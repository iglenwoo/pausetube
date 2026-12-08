# Chrome Web Store listing

Upload: `dist/pausetube-0.1.0-chrome.zip` (built with `pnpm zip`).

## Store listing tab

**Category:** Productivity
**Language:** English

**Summary** (132 chars max):

> ADHD-friendly YouTube nudges. Instead of blocking YouTube, PauseTube adds gentle friction so you notice time and choose on purpose.

**Description:**

```
PauseTube is for people who open YouTube for one video and look up an hour later.

It does not block YouTube. Blocking tends to fail: you turn it off, or you find a way around it. PauseTube adds small moments of friction to the loop instead, so you notice where your time is going and decide on purpose.

WHAT IT DOES

- Intent prompt: when you open YouTube, it asks what you are here to watch.
- Time gate: after a few minutes of browsing, it pauses the video, runs a short breathing beat, then asks what you want to do: done, a few more minutes, or end the session.
- Session timer: a small floating badge shows minutes left before the gate, minutes left in a snooze, or minutes past the gate.
- Snooze count: the toolbar icon shows how many times you snoozed this session, and its color grows more serious with each one.
- No off switch: you can snooze nudges for a few minutes, but there is no disable toggle.

SETTINGS

Tune the friction, but not turn it off: browse time before the gate, inactivity reset, breathing length, snooze options, and the intent prompt.

PRIVACY

Everything stays on your device in Chrome's local storage. PauseTube has no servers, no accounts, no analytics, and sends nothing anywhere. It only runs on youtube.com.

Open source (MIT): https://github.com/iglenwoo/pausetube
```

**Homepage URL:** https://pausetube.com
**Support URL:** https://github.com/iglenwoo/pausetube/issues

Graphics:
- Store icon 128x128: `public/icons/icon128.png`
- Screenshots: at least one, 1280x800 or 640x400 (TODO)
- Small promo tile 440x280: optional

## Privacy practices tab

**Single purpose:**

> PauseTube adds time awareness and friction to YouTube browsing (an intent prompt, a session timer, and a timed pause with a breathing exercise) to help users with ADHD use YouTube intentionally.

**Permission justifications:**

- `storage`: Saves the user's settings, the current browsing session (start time, timer, snooze state) and snooze counts in chrome.storage.local. Nothing leaves the device.
- `alarms`: Ends a snooze when its time is up, and refreshes the toolbar badge once a minute, even after the service worker has gone idle.
- `tabs`: Finds open YouTube tabs to know whether a session is active, keeps the timer running only while one is open, and closes the current YouTube tab when the user chooses "done" in the gate.
- `scripting`: On install or update, injects the PauseTube content script into YouTube tabs that were already open, so they work without a reload.
- `webNavigation`: YouTube is a single-page app. Navigation events on youtube.com tell PauseTube when the user moves to a new video without a full page load, so it can count the videos watched in the current session (stored locally only).
- Host permission `https://www.youtube.com/*`: The extension's only job is on YouTube. It shows the intent prompt, timer badge and gate overlay on youtube.com and nowhere else.

**Remote code:** No, I am not using remote code.

**Data usage:** Check no data types. Certify all three statements (no selling, no unrelated use, no creditworthiness use).

**Privacy policy URL:** https://pausetube.com/privacy
