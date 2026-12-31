# Chrome Web Store listing

Upload: `dist/pausetube-0.2.0-chrome.zip` (built with `pnpm zip`).

## Store listing tab

**Category:** Lifestyle > Well-being (or Productivity > Workflow & Planning if Well-being is missing)
**Language:** English

**Name** (from the manifest, 75 chars max; the store searches it first):

> PauseTube: Mindful Timer & Autoplay Stop for YouTube

**Summary** (from the manifest `description`, 132 chars max):

> A mindful YouTube timer for ADHD. Stops autoplay, calms thumbnails, and adds a short pause so you watch on purpose, not by habit.

**Description:**

```
PauseTube is a mindful YouTube timer for people who open YouTube for one video and look up an hour later. It helps with ADHD, screen time, and the pull of autoplay and Shorts.

It does not block YouTube. Blocking tends to fail: you turn it off, or you find a way around it. PauseTube adds small pauses to the loop instead, so you notice where your time goes and decide on purpose.

WHAT IT DOES

- Intent prompt: when you open YouTube, it asks what you are here to watch. Your answer stays in the corner of the page.
- Time gate (a soft time limit): after a few minutes, it pauses the video, breathes with you for about ten seconds, and then asks what you want to do: stop, take a few more minutes, or end the session.
- Session timer: a small badge shows the minutes left before the gate, the minutes left in a snooze, or the minutes past the gate.
- Snooze count: the toolbar icon shows how many times you snoozed in this session. Its color gets more serious with each snooze.
- Stop autoplay: every video and Short opens paused, including the next one in the queue. Your first click or key press lets it play. Thumbnails do not play a preview on hover.
- Calm thumbnails: thumbnails show in gray and stay blurred until you point at one. A paused video is gray too.
- Ask YouTube: when a video opens, PauseTube types a question into YouTube's own Ask feature, such as "Summarize the video", so you can read what a video is about before you press play. You can change the question or turn it off. If your account has no Ask button under videos, the answer opens in a new tab, through Ask YouTube in the search bar.
- No off switch: you can snooze the nudges for a few minutes, but there is no disable toggle.

SETTINGS

Tune the friction, but do not turn it off: the time before the gate, the reset after a break, the breathing length, the snooze options, the intent prompt, Stop autoplay, Calm thumbnails, and the Ask YouTube question.

PRIVACY

PauseTube keeps your settings and the current session in Chrome's local storage on your device. It has no servers, no account, and no analytics, and it sends nothing to its developer. It runs only on youtube.com.

The one thing that leaves your device is the Ask YouTube question. PauseTube types it into YouTube's Ask feature on the page, or opens it with the video's title and address in Ask YouTube search, as you would yourself. It goes to YouTube in your signed-in account. Turn Ask YouTube off in Settings to stop this.

Open source (MIT): https://github.com/iglenwoo/pausetube
```

**Homepage URL:** https://pausetube.com
**Support URL:** https://github.com/iglenwoo/pausetube/issues

Graphics:
- Store icon 128x128: `public/icons/icon128.png`
- Screenshots, 1280x800: `store/screenshots/1-breathe.png` to `4-choose.png`. Upload them in this order. To make them again, run `node scripts/store-screenshots.mjs`.
- Small promo tile 440x280: `store/screenshots/promo-tile.png`

## Privacy practices tab

**Single purpose:**

> PauseTube adds time awareness and friction to YouTube browsing (an intent prompt, a session timer, and a timed pause with a breathing exercise) to help users with ADHD use YouTube intentionally.

**Permission justifications:**

- `storage`: Saves the user's settings, the current browsing session (start time, timer, snooze state) and snooze counts in chrome.storage.local. Nothing leaves the device.
- `alarms`: Ends a snooze when its time is up, and refreshes the toolbar badge once a minute, even after the service worker has gone idle.
- `tabs`: Finds open YouTube tabs to know whether a session is active, keeps the timer running only while one is open, closes the current YouTube tab when the user chooses "done" in the gate, opens the Ask YouTube summary in a new tab, and stops the timer while that tab is in front.
- `scripting`: On install or update, injects the PauseTube content script into YouTube tabs that were already open, so they work without a reload.
- `webNavigation`: YouTube is a single-page app. Navigation events on youtube.com tell PauseTube when the user moves to a new video without a full page load, so it can count the videos watched in the current session (stored locally only).
- Host permission `https://www.youtube.com/*`: The extension's only job is on YouTube. It shows the intent prompt, timer badge and gate overlay on youtube.com and nowhere else.

**Remote code:** No, I am not using remote code.

**Data usage:** Check no data types. The developer collects no user data. The Ask YouTube question goes from the page to YouTube in the user's own account, the same as if the user typed it, and the developer never receives it. Certify all three statements (no selling, no unrelated use, no creditworthiness use).

**Privacy policy URL:** https://pausetube.com/privacy
