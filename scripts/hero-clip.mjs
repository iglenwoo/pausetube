// Renders the homepage hero clip: the real gate breathing, then the choices.
//
//   node scripts/hero-clip.mjs
//
// Writes site/media/gate.mp4 (950x694, loops) and its poster, gate.webp.
// After a run, bump ?v= on both in site/index.html.
//
// The gate's code is copied out of entrypoints/content/index.js at run time,
// so the clip follows the extension. Headless Chrome draws one frame per 1/30 s.
// A manual clock drives the page: timers and CSS animations move only when
// seek(t) runs, so every frame lands on its exact time.
// Needs Chrome (or set CHROME), ffmpeg, and cwebp.

import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PauseTubeConfig } from "../utils/config.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MEDIA = join(ROOT, "site/media");
const FPS = 30;
// CSS size of the shot around the 360px card. Rendered at 2x, then scaled to 950x694.
const VIEW = { width: 570, height: 416, deviceScaleFactor: 2, mobile: false };
const OUT = "950:694";
const POSTER_AT = 4.5; // seconds: the full orb, on "hold"
const CHOICES_HOLD = 3.3; // seconds the choices stay up before the loop
const FADE = 0.4;

const settings = PauseTubeConfig.DEFAULT_SETTINGS;
// ready 1s, inhale, hold 1s, exhale, 0.5s drift, 0.3s fade to the choices.
const SECONDS = 1 + settings.breatheInhaleSec + 1 + settings.breatheExhaleSec + 0.8 + CHOICES_HOLD;

const CANDIDATES = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
].filter(Boolean);
const chrome = CANDIDATES.find((path) => existsSync(path));
if (!chrome) {
  console.error("No Chrome found. Set CHROME to the browser binary.");
  process.exit(1);
}

// --- The page: the gate's own markup, CSS, and functions ---

const src = readFileSync(join(ROOT, "entrypoints/content/index.js"), "utf8");
const between = (from, to) => {
  const start = src.indexOf(from);
  const end = src.indexOf(to, start);
  if (start < 0 || end < 0) throw new Error(`Cannot find "${from}" in the content script.`);
  return src.slice(start, end);
};
const runBreathing = between("function runBreathing(", "function showSnoozePhase(");
const showSnoozePhase = between("function showSnoozePhase(", "function showFeedHiddenBanner(");
const template = between("banner.innerHTML = `", "`;").slice("banner.innerHTML = ".length) + "`";

const page = `<!doctype html>
<html class="pausetube-blur"><head><meta charset="utf-8">
<link rel="stylesheet" href="${pathToFileURL(join(ROOT, "entrypoints/content/style.css")).href}">
<style>html, body { margin: 0; height: 100%; background: black; overflow: hidden; }</style>
</head><body><script>
let now = 0, seq = 0;
const queue = [];
window.setTimeout = (fn, ms = 0) => { const id = ++seq; queue.push({ id, fn, at: now + ms }); return id; };
window.setInterval = (fn, ms) => { const id = ++seq; queue.push({ id, fn, at: now + ms, every: ms }); return id; };
window.clearTimeout = window.clearInterval = (id) => {
  const i = queue.findIndex((t) => t.id === id);
  if (i >= 0) queue.splice(i, 1);
};
window.requestAnimationFrame = (fn) => setTimeout(() => fn(now), 16);

// Each animation is paused when it appears and remembers its start time.
const born = new Map();
function track() {
  for (const a of document.getAnimations()) if (!born.has(a)) { born.set(a, now); a.pause(); }
}
window.seek = (t) => {
  for (;;) {
    queue.sort((a, b) => a.at - b.at || a.id - b.id);
    const next = queue[0];
    if (!next || next.at > t) break;
    now = next.at;
    if (next.every) next.at += next.every; else queue.shift();
    next.fn();
    track();
  }
  now = t;
  track();
  for (const [a, start] of born) {
    if (a.playState === "idle") { born.delete(a); continue; }
    a.currentTime = Math.max(0, t - start);
  }
};

const SETTINGS = ${JSON.stringify(settings)};
const getSettings = () => SETTINGS;
const focusableIn = (el) => [...el.querySelectorAll("button")];
${runBreathing}
${showSnoozePhase}
// The session the clip shows: 3 minutes, 3 videos, no snoozes yet.
const min = 3, videos = 3, snoozes = 0, snoozeStyle = "";
const banner = document.createElement("div");
banner.className = "pausetube-feed-banner pt-card pt-card--floating";
banner.innerHTML = ${template};
const snoozePhase = banner.querySelector(".pausetube-phase-snooze");
const cancel = snoozePhase.querySelector(".pausetube-choice-cancel");
SETTINGS.gateSnoozeOptions.forEach((m) => {
  const button = document.createElement("button");
  button.className = "pausetube-choice-snooze pt-button";
  button.textContent = m + " more min";
  snoozePhase.insertBefore(button, cancel);
});
window.start = () => {
  document.body.appendChild(banner);
  runBreathing(banner, () => showSnoozePhase(banner));
};
</script></body></html>`;

// --- Render the frames ---

const work = mkdtempSync(join(tmpdir(), "pausetube-hero-"));
const frames = join(work, "frames");
mkdirSync(frames);
writeFileSync(join(work, "gate.html"), page);

const browser = spawn(chrome, [
  "--headless=new",
  `--user-data-dir=${join(work, "profile")}`,
  "--remote-debugging-port=0",
  "--no-first-run",
  "--hide-scrollbars",
  "--allow-file-access-from-files",
  "about:blank",
]);

try {
  const wsUrl = await new Promise((resolve, reject) => {
    browser.stderr.on("data", (d) => {
      const m = String(d).match(/ws:\/\/\S+/);
      if (m) resolve(m[0]);
    });
    browser.on("exit", () => reject(new Error("Chrome exited before DevTools was ready.")));
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve) => ws.addEventListener("open", resolve));
  let lastId = 0;
  const replies = new Map();
  const listeners = [];
  ws.addEventListener("message", (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && replies.has(msg.id)) {
      replies.get(msg.id)(msg);
      replies.delete(msg.id);
    } else if (msg.method) {
      for (const l of listeners.filter((l) => l.method === msg.method)) {
        listeners.splice(listeners.indexOf(l), 1);
        l.resolve(msg);
      }
    }
  });
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = ++lastId;
      replies.set(id, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
      ws.send(JSON.stringify({ id, method, params, sessionId }));
    });
  const next = (method) => new Promise((resolve) => listeners.push({ method, resolve }));

  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const tab = (method, params) => send(method, params, sessionId);
  await tab("Page.enable");
  await tab("Emulation.setDeviceMetricsOverride", VIEW);
  const loaded = next("Page.loadEventFired");
  await tab("Page.navigate", { url: pathToFileURL(join(work, "gate.html")).href });
  await loaded;
  await tab("Runtime.evaluate", { expression: "start()" });

  const total = Math.round(SECONDS * FPS);
  for (let f = 0; f < total; f++) {
    await tab("Runtime.evaluate", { expression: `seek(${(f * 1000) / FPS})` });
    const { data } = await tab("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(frames, `${String(f).padStart(4, "0")}.png`), Buffer.from(data, "base64"));
  }
  ws.close();

  // --- Encode: fade in from black and out to black, so the loop has no seam ---

  const ffmpeg = (...args) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...args]);
  ffmpeg(
    "-framerate", String(FPS), "-i", join(frames, "%04d.png"),
    "-vf", `scale=${OUT}:flags=lanczos,fade=t=in:st=0:d=${FADE},fade=t=out:st=${SECONDS - FADE - 0.1}:d=${FADE + 0.1},format=yuv420p`,
    "-c:v", "libx264", "-crf", "22", "-preset", "slow", "-movflags", "+faststart", "-an",
    join(MEDIA, "gate.mp4"),
  );
  const poster = join(work, "poster.png");
  const posterFrame = join(frames, `${String(Math.round(POSTER_AT * FPS)).padStart(4, "0")}.png`);
  ffmpeg("-i", posterFrame, "-vf", `scale=${OUT}:flags=lanczos`, poster);
  execFileSync("cwebp", ["-quiet", "-q", "85", poster, "-o", join(MEDIA, "gate.webp")]);
  console.log(`wrote site/media/gate.mp4 (${total} frames, ${SECONDS.toFixed(1)} s) and gate.webp`);
} finally {
  browser.kill();
  rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
