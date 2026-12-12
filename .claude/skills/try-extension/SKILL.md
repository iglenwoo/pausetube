---
name: try-extension
description: Build PauseTube, load it as an unpacked extension in Chromium, and take screenshots of the popup, options, gallery, and debug pages. Use to see a change in the real extension, to check for console errors, or when another skill asks for a screenshot of an extension surface.
---

# Try the extension

This skill builds the extension and opens its own pages in Chromium with the extension loaded. The pages run with real `chrome.storage` and a real service worker.

## Steps

1. Run `pnpm install` if `node_modules/` does not exist.
2. Run `pnpm build`. The build goes to `dist/chrome-mv3/`.
3. Take the screenshots:

   ```bash
   node .claude/skills/try-extension/screenshot.mjs --out <scratch folder>
   ```

4. Read each screenshot. Report each console error that the script prints.

## Script options

- Give page names to take only those pages: `popup`, `options`, `gallery`, `debug`. With no names, the script takes all four.
- Add `--light` for the light theme. The default is dark. A UI change needs both themes, so run the script once with `--light` and once without it.
- The script writes `<page>-<theme>.png` to the `--out` folder. Without `--out`, it writes to the system temp folder.
- The script crops the popup to its own size. The other pages are full-page screenshots.

## Limits

- The script needs Playwright and its Chromium. Cloud sessions have both. On a local computer, run `npm install -g playwright`, then `npx playwright install chromium`.
- The script does not open YouTube. The content script (`entrypoints/content/`) runs only on youtube.com, and the cloud network blocks youtube.com. To see the gate, the intent card, or the badge, use the gallery page. It copies the overlay markup from `entrypoints/content/index.js`.
- To test the content script on YouTube, load `dist/chrome-mv3/` by hand on your own computer. Open `chrome://extensions`, turn on Developer mode, and click Load unpacked.
