// AI video summary, background side.
// The content script fetches the transcript on youtube.com and sends it here
// over a port. This module owns the API key, the Anthropic call, and a small
// cache of finished summaries, so the key never reaches the page.

import Anthropic from "@anthropic-ai/sdk";
const API_ORIGINS = ["https://api.anthropic.com/*"];
const MODEL = "claude-opus-5-5";
const CACHE_KEY = "summaries";
const CACHE_LIMIT = 30;

function resolveLanguage(setting) {
  if (setting) return setting;
  try {
    const code = chrome.i18n.getUILanguage();
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) || "English";
  } catch {
    return "English";
  }
}

function systemPrompt(language) {
  return `You summarize YouTube videos for someone who is trying to spend less time on YouTube. They read your summary instead of watching the video, so the summary must carry what the video actually says: its claims, steps, numbers, and conclusion. Do not describe what the video "talks about"; state it.

Write in ${language}. Use plain text only: no Markdown headings, bold, or tables.

Format:
1. One sentence with the main takeaway.
2. Three to seven lines that each start with "• ", each one a concrete point from the video.
3. One last line that says who would still gain from watching the full video, and why.

If the transcript is mostly song lyrics, or has almost no content, say that in one line instead.`;
}

function userContent({ title, channel, transcript }) {
  const attrs = [title && `title: ${title}`, channel && `channel: ${channel}`].filter(Boolean).join("\n");
  return `${attrs}\n\n<transcript>\n${transcript}\n</transcript>`;
}

// Text of the final answer. With server-side fallbacks, a model that declined
// leaves a "fallback" block; only the text after the last one is the answer.
function finalText(message) {
  const blocks = message.content;
  let start = 0;
  blocks.forEach((b, i) => { if (b.type === "fallback") start = i + 1; });
  return blocks.slice(start).filter((b) => b.type === "text").map((b) => b.text).join("").trim();
}

async function readCache(videoId, language) {
  const { [CACHE_KEY]: cache = {} } = await chrome.storage.local.get(CACHE_KEY);
  const hit = cache[videoId];
  return hit && hit.language === language ? hit.text : null;
}

async function writeCache(videoId, language, text) {
  const { [CACHE_KEY]: cache = {} } = await chrome.storage.local.get(CACHE_KEY);
  cache[videoId] = { text, language, at: Date.now() };
  const ids = Object.keys(cache).sort((a, b) => cache[b].at - cache[a].at);
  for (const id of ids.slice(CACHE_LIMIT)) delete cache[id];
  await chrome.storage.local.set({ [CACHE_KEY]: cache });
}

function errorReply(err) {
  if (err instanceof Anthropic.AuthenticationError) {
    return { code: "auth", message: "Anthropic rejected the API key. Check it in PauseTube Settings." };
  }
  if (err instanceof Anthropic.RateLimitError) {
    return { code: "rate", message: "Anthropic is rate limiting this API key. Try again in a minute." };
  }
  if (err instanceof Anthropic.APIConnectionError) {
    return { code: "network", message: "PauseTube could not reach the Anthropic API." };
  }
  if (err instanceof Anthropic.APIError) {
    return { code: "api", message: `The Anthropic API returned an error (${err.status}): ${err.message}` };
  }
  return { code: "other", message: String(err?.message || err) };
}

// One port per summary panel. Protocol:
//   page -> {type: "open", videoId}
//   bg   -> {type: "done", text} (cached) | {type: "error", code, message} | {type: "need-transcript"}
//   page -> {type: "transcript", title, channel, transcript}
//   bg   -> {type: "delta", text}* then {type: "done", text} or {type: "error", ...}
//   page -> {type: "ping"} every 20s keeps the service worker awake.
// Closing the port (navigation, "Watch anyway") cancels the request.
export function handleSummaryPort(port, getSettings) {
  let stream = null;
  let closed = false;
  let videoId = null;
  let language = null;
  let apiKey = null;

  const send = (msg) => { if (!closed) port.postMessage(msg); };

  port.onDisconnect.addListener(() => {
    closed = true;
    stream?.abort();
  });

  port.onMessage.addListener(async (msg) => {
    if (msg.type === "open") {
      videoId = msg.videoId;
      const settings = await getSettings();
      language = resolveLanguage(settings.summaryLanguage);

      const cached = await readCache(videoId, language);
      if (cached) return send({ type: "done", text: cached });

      ({ anthropicApiKey: apiKey } = await chrome.storage.local.get("anthropicApiKey"));
      if (!apiKey) {
        return send({ type: "error", code: "no-key", message: "Add your Anthropic API key in PauseTube Settings to get summaries." });
      }
      if (!(await chrome.permissions.contains({ origins: API_ORIGINS }))) {
        return send({ type: "error", code: "no-permission", message: "PauseTube needs access to api.anthropic.com. Turn the summary off and on again in Settings." });
      }
      return send({ type: "need-transcript" });
    }

    if (msg.type === "transcript") {
      try {
        const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
        stream = client.beta.messages.stream({
          model: MODEL,
          max_tokens: 16000,
          // A summary is routine work, and the reader is waiting on the page.
          output_config: { effort: "low" },
          // If a safety classifier declines, the API retries on a fallback model.
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system: systemPrompt(language),
          messages: [{ role: "user", content: userContent(msg) }],
        });
        stream.on("text", (delta) => send({ type: "delta", text: delta }));
        const message = await stream.finalMessage();

        if (message.stop_reason === "refusal") {
          return send({ type: "error", code: "refusal", message: "Claude declined to summarize this video." });
        }
        const text = finalText(message);
        if (!text) return send({ type: "error", code: "empty", message: "The summary came back empty." });
        await writeCache(videoId, language, text);
        send({ type: "done", text });
      } catch (err) {
        if (closed) return; // aborted on purpose
        send({ type: "error", ...errorReply(err) });
      }
    }
  });
}
