// Video transcript, read the way YouTube's own "Show transcript" panel does.
// Runs in the content script on youtube.com, so these are same-origin calls.
//
// 1. /youtubei/v1/next returns the watch page data for a video ID. It carries
//    the command behind the "Show transcript" button, with an opaque `params`.
// 2. /youtubei/v1/get_panel with that panel ID and params returns the segments.
//
// The caption track URLs in the player response are not usable: since 2025
// they return an empty body without a proof-of-origin token. Requests go out
// without cookies: the transcript is public, and the user's account stays out.

const FALLBACK_CLIENT_VERSION = "2.20261202.10.00";
let clientVersion = null;

// The page's ytcfg lives in the main world, out of reach of a content script,
// but its JSON is inlined in a <script> tag of the first page load.
function getClientVersion() {
  if (clientVersion) return clientVersion;
  for (const s of document.querySelectorAll("script:not([src])")) {
    const m = s.textContent.match(/"INNERTUBE_CLIENT_VERSION":"([\d.]+)"/);
    if (m) return (clientVersion = m[1]);
  }
  return FALLBACK_CLIENT_VERSION;
}

async function innertube(endpoint, body, signal) {
  const res = await fetch(`/youtubei/v1/${endpoint}?prettyPrint=false`, {
    method: "POST",
    credentials: "omit",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      context: { client: { clientName: "WEB", clientVersion: getClientVersion(), hl: "en" } },
      ...body,
    }),
    signal,
  });
  if (!res.ok) throw new Error(`YouTube ${endpoint} returned ${res.status}`);
  return res.json();
}

// Depth-first over every object in a response. Innertube nests renderers
// deeply, and their paths move often; their names move less.
function* objects(node, depth = 0) {
  if (!node || typeof node !== "object" || depth > 100) return;
  yield node;
  for (const v of Object.values(node)) yield* objects(v, depth + 1);
}

function runsText(t) {
  return t?.simpleText ?? t?.runs?.map((r) => r.text).join("") ?? "";
}

// Returns { title, channel, transcript } or null when the video has none.
export async function fetchTranscript(videoId, signal) {
  const next = await innertube("next", { videoId }, signal);

  let panel = null;
  let title = "";
  let channel = "";
  for (const o of objects(next)) {
    const cmd = o.updateEngagementPanelContentCommand;
    const tag = cmd?.contentSourcePanelIdentifier?.tag;
    if (!panel && cmd?.globalConfiguration?.params && /transcript/i.test(tag || "")) {
      panel = { panelId: tag, params: cmd.globalConfiguration.params };
    }
    if (!title && o.videoPrimaryInfoRenderer) title = runsText(o.videoPrimaryInfoRenderer.title);
    if (!channel && o.videoOwnerRenderer) channel = runsText(o.videoOwnerRenderer.title);
  }
  if (!panel) return null;

  const data = await innertube("get_panel", panel, signal);
  const lines = [];
  for (const o of objects(data)) {
    if (o.transcriptSegmentViewModel) lines.push(o.transcriptSegmentViewModel.simpleText || "");
    else if (o.transcriptSegmentRenderer) lines.push(runsText(o.transcriptSegmentRenderer.snippet));
  }
  const transcript = lines.map((l) => l.trim()).filter(Boolean).join("\n");
  return transcript ? { title, channel, transcript } : null;
}
