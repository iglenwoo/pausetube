# PauseTube

YouTube nudges for ADHD brains. PauseTube does not block YouTube. It adds a short pause, so you choose to keep watching on purpose.

## What it does

- **Intent prompt** on first visit: *"What are you here to watch?"*
- **Time-gate overlay** after 3 min of browsing: pauses the video, runs a ~10s breathing beat, then asks what you want to do: done, more minutes, or cancel the session.
- **Session timer** with minute pulses and a floating badge: blue = minutes left before the gate, yellow = minutes left in a snooze, red = minutes past the gate.
- **Snooze count** on the extension icon. The color blends from blue at 1 through violet and crimson to red-black at 10+, getting more serious with each snooze. Resets with the session.
- **Snooze, no off switch.** Suppress nudges for 1/5/10 min from the popup, or 1/3 min from the overlay. No disable toggle.
- **Stop autoplay (on by default).** Every video and Short opens paused, including the next one in the queue and the next Short you scroll to. Your first click or key press lets play through. Thumbnails do not play a preview on hover. A snooze does not change this.
- **Calm thumbnails (on by default).** Thumbnails show in gray and stay blurred until you point at them. Then they get sharp, but stay gray. A paused video, a Short included, is gray too, and blurred when blur is on, until it plays. Cards also lose YouTube's colored hover effect. You can choose gray only, or turn it off. A snooze does not change this.
- **Ask YouTube (on by default).** Each video opens paused, and PauseTube sends a question to YouTube's own Ask feature. The default question is "Summarize the video". You can write your own, for example "요약". The answer shows in YouTube's Ask panel, and you decide whether to press play. If your account has no Ask button under videos, the answer opens in a new tab, through Ask YouTube in the search bar.

## Settings

You can tune the friction, but not turn it off, from the **⚙ Settings** link in the popup (or the extension's options page):

- **Browse time before the gate** (default 3 min) and **inactivity reset** (default 30 min)
- **Breathing inhale / exhale** length
- **Snooze button** options for the popup and the gate
- **Intent prompt** on/off, and whether to also prompt on links opened from outside YouTube
- **Stop autoplay** on/off, and **Calm thumbnails**: gray and blurred, gray only, or off
- **The question to ask YouTube** when a video opens. Leave it empty to turn this off.

## Ask YouTube

YouTube's Ask feature (Gemini) answers questions about a video. YouTube offers it only to signed-in adults, in some countries, on some videos. [utils/ask.js](utils/ask.js) does what a person would do:

1. Pause the video. It stays paused until the answer is on screen.
2. Click the Ask button in the video description. The click works while the description is collapsed. When you move to the next video, the Ask panel stays open and YouTube starts a fresh chat in it.
3. Type the question from Settings into the Ask box with `document.execCommand("insertText")` and one `keyup`, and click Send. YouTube enables Send only after a key event. If the box empties before Send, PauseTube tries once more.
4. The answer stays in YouTube's Ask panel. PauseTube follows it until YouTube adds its follow-up question chips, then lets go of the pause.

Some accounts have no Ask button under videos, but have Ask YouTube in the search bar. If there is no Ask button after 10 seconds, PauseTube looks for that:

1. It looks at the search box. The box is a `textarea` on accounts that have Ask YouTube, and an `input` on accounts that do not.
2. It opens `/results?search_query=<question, title, and video URL>&page=ai_search` in a new tab. YouTube answers there, so there is nothing to type. Ask YouTube gives short answers to short questions, so the default question becomes a request for 5 to 15 key points in detail, from this video only. Your own question goes as it is. If a gate or the intent prompt is on screen, the tab opens in the background.
3. The summary page does not add to the video count, and the timer stops while that tab is in front. PauseTube opens one summary tab for each video, not one for each reload.

If neither is available, a short note says so and the video is left alone. A snooze does not skip the question.

The selectors use element names, not English labels, so the flow also works when YouTube's UI is in another language. PauseTube's focus trap lets its own `keyup` through while a gate is on screen.

Settings are sparse overrides on the schema in [`utils/config.js`](./utils/config.js). That one schema drives the defaults, the options form, and validation. Only changed knobs are stored, so the rest keep tracking the defaults across updates.

## Develop

Built with [WXT](https://wxt.dev). Needs Node 22+ and pnpm (`brew install pnpm`).

```sh
pnpm install
pnpm dev      # dev build in dist/chrome-mv3-dev/ with hot reload; load it unpacked
pnpm build    # production build in dist/chrome-mv3/
pnpm zip      # store-ready zip in dist/
pnpm icons    # regenerate public/icons/*.png and site/icon.svg from icons/icon.svg
pnpm tokens   # regenerate the token files from DESIGN.md
pnpm lint     # check that all styles use the DESIGN.md tokens
```

To load a build by hand: `chrome://extensions` → enable **Developer mode** → **Load unpacked** → select `dist/chrome-mv3/`.

The version comes from `package.json`; the rest of the manifest from `wxt.config.js` and `entrypoints/`.

## Project layout

```
DESIGN.md               Design system: tokens and rules (source for pnpm tokens)
wxt.config.js           Manifest fields (permissions, icons)
utils/config.js         Settings schema + defaults + validation (shared everywhere)
utils/ask.js            Sends a question to YouTube's Ask panel (content script side)
utils/tokens.js         Generated color tokens for JavaScript
assets/tokens.css       Generated CSS tokens for the extension
assets/components.css   Shared pt- components: buttons, inputs, cards, chips
scripts/                Token generator and style checks
entrypoints/
  background.js         Service worker (session, timers, snooze, settings, tab tracking)
  content/index.js      Injected on youtube.com (overlay, intent, badge, pulse, autoplay, Ask)
  content/style.css     Overlay + badge styles
  popup/                Extension popup (stats, snooze, cancel)
  options/              Settings page
  debug/                Developer state console
  gallery/              Every component and overlay in every state
public/icons/           Action icons
icons/                  Icon source SVG + generator
site/                   pausetube.com landing and privacy pages (site/tokens.css is generated)
```

State lives in `chrome.storage.local`. Timer runs only while a YouTube tab is open.

## License

[MIT](LICENSE)
