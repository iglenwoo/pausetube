---
name: ui-change
description: Make or check a UI change in PauseTube by the rules in DESIGN.md and CLAUDE.md. Use for any change to CSS, HTML, or visible text in assets/, entrypoints/, or site/, and to add a pt- component or a design token.
---

# Make a UI change

`DESIGN.md` is the source of truth for colors, type, spacing, radii, and motion. These rules apply to the extension and to the website in `site/`.

## Before you change code

1. Read `DESIGN.md`. Read the sections for the parts that you change, at least Components and Do's and Don'ts.
2. Find the `pt-` components in `assets/components.css` that the change can use. Page CSS adds layout only.

## Rules for the change

- In CSS, use only `--pt-*` tokens. Use semantic names, for example `--pt-color-surface` and `--pt-color-text-muted`.
- In JavaScript, import `COLORS` from `utils/tokens.js` when code needs a color value.
- Use px. Do not use rem, because on YouTube rem scales from the YouTube root font size.
- If you need a new token, add it to the front matter of `DESIGN.md`, then run `pnpm tokens`. Do not edit `assets/tokens.css`, `site/tokens.css`, or `utils/tokens.js` by hand.
- If you add a component, add it to `assets/components.css` and add each of its states to `entrypoints/gallery/index.html`. Use `data-pt-state` to show hover, focus, and active states.
- If you change overlay markup in `entrypoints/content/index.js`, make the same change in `entrypoints/gallery/index.html`. The gallery copies that markup.
- If you change the site, edit `site/components.css` and `site/style.css`. The site deploys from `main` through `.github/workflows/pages.yml`.

## After the change

1. Run `pnpm lint`. It fails on raw colors, raw font sizes, raw radii, rem units, and stale token files. Fix each failure and run it again.
2. Run the `try-extension` skill. Take screenshots of the gallery and of each page that changed, in dark and in light.
3. If you changed the site, take a screenshot of `site/index.html` or `site/privacy.html` with Playwright at a width of 1280 px and at 390 px.
4. Look at each screenshot. Make sure that the change looks right, that text does not overflow, and that both themes have enough contrast.
5. Tell the user which screenshots you took and what you saw in them. Send the screenshots of the changed surfaces.
