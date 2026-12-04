// Summary from YouTube's own "Ask" feature (Gemini), driven from the page.
// Free, but YouTube offers Ask only to signed-in adults, in some countries,
// on some videos. Runs in the content script.
//
// The flow is what a person would do: open the Ask panel from the button in
// the description, click its "Summarize the video" suggestion, and read the
// answer as it streams in. With no suggestion, it types the question instead. Selectors use element names, not English labels, so the flow
// also works when YouTube's UI is in another language.

const ASK_SECTION_BUTTON = "yt-video-description-youchat-section-view-model button";
const ASK_PANEL = 'ytd-engagement-panel-section-list-renderer[target-id="PAyouchat"]';
const PANEL_OPEN = "ENGAGEMENT_PANEL_VISIBILITY_EXPANDED";

// Key events this module sends to YouTube's chat box. PauseTube's own focus
// trap lets these through while a gate is on screen.
export const syntheticKeyEvents = new WeakSet();

export class AskError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, { timeout, signal, every = 250 }) {
  const end = Date.now() + timeout;
  for (;;) {
    if (signal?.aborted) throw new AskError("aborted", "Stopped.");
    const v = fn();
    if (v) return v;
    if (Date.now() > end) return null;
    await sleep(every);
  }
}

function openPanel() {
  const panel = document.querySelector(ASK_PANEL);
  return panel?.getAttribute("visibility") === PANEL_OPEN &&
    panel.querySelector("yt-chat-input-view-model textarea")
    ? panel
    : null;
}

// Every entry in the chat is a you-chat-item-view-model. Some hold only chips
// of suggested questions: the opening ones, and the follow-ups that YouTube
// adds after each answer.
const CHIPS = "you-chat-chips-data, yt-suggested-prompt-view-model";

function chatItems(panel) {
  return [...panel.querySelectorAll("you-chat-item-view-model")];
}

const isChips = (item) => item.querySelector(CHIPS) !== null;

// The answer is Markdown rendered into a markdown-div. innerText drops list
// bullets, so lists are read item by item. The thumbs and other buttons sit
// outside the markdown-div and stay out of the text.
function answerText(item) {
  const md = item.querySelector("markdown-div");
  if (!md) return item.innerText;
  const blocks = [];
  for (const el of md.children) {
    if (el.tagName === "UL" || el.tagName === "OL") {
      for (const li of el.querySelectorAll(":scope > li")) blocks.push(`• ${li.innerText.trim()}`);
    } else {
      const t = el.innerText.trim();
      if (t) blocks.push(t);
    }
  }
  return blocks.join("\n");
}

// Gemini writes light Markdown, and the panel shows the asterisks as text.
function clean(text) {
  return text.replace(/\*\*?([^*\n]+?)\*\*?/g, "$1").replace(/\n{3,}/g, "\n\n").trim();
}

// The suggestion chips a fresh Ask chat opens with. "Summarize the video"
// comes first. Its label follows the YouTube language, so match the word
// where it can, and fall back to the first chip.
function summarizeChip(panel) {
  const chips = [...panel.querySelectorAll("yt-suggested-prompt-view-model button")].filter(
    (b) => b.getClientRects().length > 0
  );
  return chips.find((b) => /summar|요약/i.test(b.innerText)) || chips[0] || null;
}

// Types the question the way a keyboard would, then presses Send. insertText
// fires real input events, and the keyup is what makes YouTube enable Send.
// Focus goes straight back, so someone typing in the intent prompt at that
// moment does not lose keys to the Ask box.
async function typeAndSend(panel, prompt, signal) {
  const box = panel.querySelector("yt-chat-input-view-model textarea");
  if (!box) return false;
  const hadFocus = document.activeElement;
  box.focus();
  box.select();
  document.execCommand("insertText", false, prompt);
  const keyup = new KeyboardEvent("keyup", { bubbles: true, key: " " });
  syntheticKeyEvents.add(keyup);
  box.dispatchEvent(keyup);
  if (hadFocus && hadFocus !== document.body) hadFocus.focus?.();
  else box.blur();

  const send = await waitFor(
    () => {
      // Send is the form's submit button. It has no type attribute, so match
      // the property (a button's type defaults to "submit").
      const b = [...panel.querySelectorAll("yt-chat-input-view-model button")].find(
        (x) => x.type === "submit"
      );
      return b && !b.disabled ? b : null;
    },
    { timeout: 3000, signal, every: 100 }
  );
  if (!send) return false;
  send.click();
  return true;
}

// Asks for a summary of the video on screen and leaves the answer in YouTube's
// Ask panel. Calls onText with the answer so far while it streams, and
// resolves with the final text.
export async function askYouTube({ videoId, prompt, signal, onText }) {
  // After an in-app navigation the watch page swaps its data in place. Wait
  // until it shows this video, so the Ask button belongs to it.
  const ready = await waitFor(
    () =>
      document.querySelector("ytd-watch-flexy")?.getAttribute("video-id") === videoId &&
      document.querySelector(ASK_SECTION_BUTTON),
    { timeout: 10000, signal }
  );
  if (!ready) {
    throw new AskError(
      "no-ask",
      "YouTube's Ask is not available for this video. It needs a signed-in account, and YouTube offers it only in some countries and on some videos."
    );
  }
  await sleep(500); // let the description finish re-rendering

  let panel = openPanel();
  if (!panel) {
    document.querySelector(ASK_SECTION_BUTTON).click();
    panel = await waitFor(openPanel, { timeout: 8000, signal });
  }
  if (!panel) throw new AskError("no-panel", "YouTube's Ask panel did not open.");

  // Remember the entries already there, not their count: when the video
  // changes, YouTube resets an open panel to a fresh chat, and that can land
  // after this point.
  const seen = new Set(chatItems(panel));

  // Click "Summarize the video". The chips can load a moment after the panel.
  const chip = await waitFor(() => summarizeChip(document.querySelector(ASK_PANEL) || panel), {
    timeout: 3000,
    signal,
  });
  if (chip) {
    chip.click();
  } else {
    // No chip (a chat already under way): type the question. A panel reset
    // can empty the box before Send is pressed, so the step gets a second try.
    let sent = false;
    for (let attempt = 0; attempt < 2 && !sent; attempt++) {
      if (attempt > 0) await sleep(1000);
      sent = await typeAndSend(document.querySelector(ASK_PANEL) || panel, prompt, signal);
    }
    if (!sent) throw new AskError("no-send", "PauseTube could not send the question to YouTube's Ask.");
  }

  // Wait for the answer, then follow it until the follow-up chips show up
  // (the answer is complete) or the text stops changing.
  const end = Date.now() + 90000;
  let last = "";
  let stableSince = Date.now();
  for (;;) {
    if (signal?.aborted) throw new AskError("aborted", "Stopped.");
    const current = document.querySelector(ASK_PANEL) || panel;
    const fresh = chatItems(current).filter((i) => !seen.has(i));
    const answers = fresh.filter((i) => !isChips(i));
    const text = clean(answers.map(answerText).join("\n\n"));
    if (text !== last) {
      last = text;
      stableSince = Date.now();
      if (text) onText?.(text);
    }
    const finished = fresh.some(isChips);
    if (last && (finished || Date.now() - stableSince > 4000)) return last;
    if (Date.now() > end) {
      if (last) return last;
      throw new AskError("timeout", "YouTube's Ask did not answer in time.");
    }
    await sleep(400);
  }
}
