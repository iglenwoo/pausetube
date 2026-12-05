# PauseTube

## Design system

Before any UI change, read `DESIGN.md`. It is the source of truth for colors, type, spacing, radii, and motion, in the extension and on the website (`site/`).

- Build UI from the `pt-` components in `assets/components.css`. Page CSS adds layout only. A new component also goes on the gallery page (`entrypoints/gallery/`).
- In CSS, use only the `--pt-*` tokens. Prefer semantic names such as `--pt-color-surface` and `--pt-color-text-muted`.
- In JavaScript, import `COLORS` from `utils/tokens.js` when code needs a color value.
- To add or change a token, edit the front matter of `DESIGN.md`, then run `pnpm tokens`. Do not edit `assets/tokens.css`, `site/tokens.css`, or `utils/tokens.js` by hand.
- Use px, never rem. On YouTube, rem scales from YouTube's root font size.
- After a UI change, run `pnpm lint`. It fails on raw colors, raw font sizes, raw radii, rem units, and stale token files. Then take a screenshot of the gallery page and of the surface that changed.
