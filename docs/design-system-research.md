# Design system research for the PauseTube extension

Date: 2026-12-03

## Recommendation

Build a small design system of your own. Do not adopt Tailwind, shadcn/ui, or a web component library. The system has four parts:

1. A `DESIGN.md` file at the repository root, in the Google Labs DESIGN.md format. Claude reads it before any UI work.
2. One token file, `assets/tokens.css`, that a script generates from `DESIGN.md`. A token is a named value, for example `--pt-color-accent`.
3. A lint step that fails when CSS uses a raw color or size instead of a token.
4. A gallery page that shows every component in every state, so that Claude and you can look at the result.

The popular systems are a poor fit for the content script on YouTube, and the extension is small. Claude follows a short, closed list of tokens and rules well, and a lint catches the drift that prose rules do not.

## What the extension has today

| Surface | File | Notes |
|---|---|---|
| Popup | `entrypoints/popup/index.html` | 280 px wide, inline `<style>` block |
| Options page | `entrypoints/options/index.html` | Opens in a tab, 560 px column, inline `<style>` block |
| YouTube overlays | `entrypoints/content/style.css`, `index.js` | Gate, breathing circle, intent prompt, badge, toast, minute pulse, summary panel |
| Debug page | `entrypoints/debug/index.html` | Session state and controls |
| Marketing site | `site/style.css` | Separate palette, light and dark mode |

Facts from the code:

- The extension uses plain JavaScript and no UI framework. The build tool is WXT.
- The entrypoints use about 40 different hex colors. Many are near duplicates, for example `#888`, `#8b8ba7`, `#6b7280`, `#666`, and `#555` for muted text.
- Font sizes are 10, 11, 12, 13, 14, 15, 16, 18, and 24 px, plus one 180 px display size.
- Each page repeats the font stack and the palette. No file shares values between the pages.
- The extension is dark only, with a navy base (`#0f0f23`). The site uses warm stone neutrals with the same indigo accent (`#6366f1`) and supports light and dark mode.
- The content script adds its CSS to YouTube's document directly. All classes use the `pausetube-` prefix, but YouTube's CSS can still reach the overlay elements, and the overlay CSS applies to the whole page.

## Constraints from the extension

The content script UI lives inside YouTube's page. That fact rules out most ready-made systems.

1. The `rem` unit is unsafe. A `rem` value scales from the font size of the page's `<html>` element, not from the overlay. YouTube's CSS sets that size to 10 px, so a `1rem` value becomes 10 px instead of 16 px. The WXT documentation states the same problem for its shadow root UI. Make sure that the 10 px value is current: run `getComputedStyle(document.documentElement).fontSize` on a YouTube page. Use `px` for all tokens.
2. CSS `@property` rules do not work inside a shadow root (an isolated DOM subtree with its own styles). Tailwind v4 depends on `@property` for its shadow and ring utilities, and those utilities break in a shadow root. The fixes are PostCSS plugins or a copy of the rules in the main document.
3. `window.customElements` is `null` in a Chrome content script, because content scripts run in an isolated world. A web component library therefore needs a polyfill or a script in the page world, and a page-world script cannot call `browser.runtime`.
4. Some rules must stay global, because they target YouTube elements. These are the feed hide rules, the page dim layer, and the scroll lock.
5. An MV3 extension cannot load remote code. Fonts and CSS must ship in the package. The current system font stack is a good default.
6. The gate must appear at once. A large CSS or component bundle adds delay on every YouTube page.

## Constraints from Claude following the system

1. One source of truth. Claude reads one file before UI work, and a `CLAUDE.md` line points to it.
2. A closed set of names. Claude picks well from a list of tokens. Claude drifts when the rule is a description such as "use soft colors".
3. A machine check. A lint that fails on a raw hex value catches drift without a human review.
4. A visual check. A gallery page lets Claude take a screenshot after a change and compare it to the rules.
5. Familiarity. Claude knows Tailwind and shadcn/ui very well. That is the main argument for them. The constraints above set the cost.

## Options compared

| Option | Content script on YouTube | Fits plain JS | Claude knows it | Cost to adopt | Verdict |
|---|---|---|---|---|---|
| Tailwind CSS v4 | Needs a rem-to-px plugin and an `@property` workaround | Yes | Very well | Medium | Not now |
| shadcn/ui | Same Tailwind problems, plus React in the content script | No, needs a React rewrite | Very well | High | No |
| Web Awesome (the Shoelace successor) | Needs a custom elements polyfill | Yes | Partly | Medium | No |
| Open Props (CSS variables only) | Works, but many sizes use `rem` | Yes | Partly | Low | Borrow values, do not depend on it |
| Own tokens, DESIGN.md, and lint | Works | Yes | Follows the file | Low | Recommended |

Tailwind becomes a good choice if the extension grows to many more screens. If you add it later, the token names from this plan map onto a Tailwind theme.

## The recommended system

### 1. DESIGN.md

Google Labs published DESIGN.md as an open format in April 2026 (Apache 2.0, alpha). The file has YAML front matter with machine-readable tokens and a Markdown body with the reasons. The token groups are `colors`, `typography`, `rounded`, `spacing`, and `components`. The body sections are Overview, Colors, Typography, Layout, Elevation and Depth, Shapes, Components, and Do's and Don'ts. A token can refer to another token, for example `{colors.accent}`.

The CLI checks the file:

```sh
npx @google/design.md lint DESIGN.md
```

The lint finds structure errors and broken references, and one source says that it also checks WCAG contrast. The CLI is alpha, so pin its version.

The Overview section holds the product voice, for example "calm friction, never shame". Claude applies that sentence to every new screen, so write it with care.

Anthropic's `frontend-design` skill for Claude Code pushes for bold, distinctive visuals. When a project has its own design system, the skill applies only where the system is silent. A complete DESIGN.md keeps Claude inside the system.

### 2. Token file

A script, `pnpm tokens`, reads the front matter of `DESIGN.md` and writes `assets/tokens.css`. This follows the pattern of `pnpm icons`. One source of values prevents drift between the two files.

The token file has three layers:

- Primitive tokens hold raw values, for example `--pt-indigo-500: #6366f1`. Only the token file uses them.
- Semantic tokens name a purpose, for example `--pt-color-surface`, `--pt-color-text-muted`, `--pt-color-accent`, `--pt-color-danger`, `--pt-space-3`, `--pt-radius-md`, `--pt-font-size-sm`, and `--pt-duration-fast`. Component CSS uses only these.
- Component tokens exist only where a component needs its own value, for example `--pt-gate-width`.

Rules for the file:

- Every token uses the `--pt-` prefix, so that no name collides with a YouTube variable.
- The file declares tokens on `:root, :host`, so that they work on extension pages and in a shadow root.
- All sizes use `px`.

```css
:root, :host {
  --pt-indigo-500: #6366f1;
  --pt-color-accent: var(--pt-indigo-500);
  --pt-color-surface: #1a1a2e;
  --pt-space-3: 12px;
  --pt-radius-md: 8px;
}
```

### 3. Checks

1. Move the inline `<style>` blocks of the popup, options, and debug pages into `.css` files. Stylelint then reads them without an HTML parser.
2. Add Stylelint with the built-in `color-no-hex` rule. Turn the rule off for `assets/tokens.css` only.
3. Add `stylelint-declaration-strict-value` for `font-size`, `border-radius`, `z-index`, and `transition-duration`, so that these properties need a token.
4. Add a short script that searches the `.js` files for hex colors and `px` values in template strings. `entrypoints/content/index.js` sets some styles from JavaScript.
5. Add one `pnpm lint` command that runs the DESIGN.md lint, Stylelint, and the script.

### 4. Gallery page

Extend the debug page, or add a new `entrypoints/gallery/` page, that shows each component in each state. The list is the gate in each phase, the intent prompt, the badge in blue, yellow, and red, the snooze chips, the toast, the minute pulse, and the summary panel while loading, done, and failed. Claude opens the page and takes a screenshot after each UI change. You also test in Brave by hand, and the page gives you all states without a wait for the timer.

### 5. Overlay isolation

Move the overlay UI into a WXT shadow root with `createShadowRootUi`. WXT adds `all: initial` to the root, which stops YouTube's inherited styles. The global rules for feed hide, page dim, and scroll lock stay in a small global sheet. Do this step on its own, because it changes how `entrypoints/content/index.js` (1064 lines) builds its DOM.

## Decisions for you

1. Visual direction. Keep the navy base of the extension, or move to the stone neutrals of the site so that the brand is the same in both places.
2. Light mode. The site supports it and the extension does not. The popup and options page can follow the system setting. The overlay can stay dark, because it covers a video.
3. Shadow root timing. Do the move in the redesign, or after the tokens are in place.

## Migration steps

1. Write `DESIGN.md` from the current values, and merge the near-duplicate colors and sizes.
2. Write the `pnpm tokens` script and generate `assets/tokens.css`.
3. Add a `CLAUDE.md` line: "Before any UI change, read DESIGN.md. Use only `--pt-*` semantic tokens."
4. Move the popup, options, and debug styles into `.css` files that use tokens.
5. Change `entrypoints/content/style.css` to use tokens.
6. Add the lint command and the gallery page.
7. Move the overlay into a shadow root.

## Sources

- [DESIGN.md specification, Google Labs](https://raw.githubusercontent.com/google-labs-code/design.md/main/docs/spec.md)
- [DESIGN.md README](https://cdn.jsdelivr.net/gh/google-labs-code/design.md@main/README.md)
- [WXT shadow root UI type reference](https://wxt.dev/api/reference/wxt/utils/content-script-ui/shadow-root/type-aliases/shadowrootcontentscriptuioptions)
- [WXT content scripts guide](https://wxt.dev/guide/essentials/content-scripts)
- [WXT shadow root source note on rem units](https://app.unpkg.com/wxt@0.21.1/files/dist/utils/content-script-ui/shadow-root.d.mts)
- [Tailwind in shadow DOM, rem case study](https://dev.to/dhirajarya01/how-i-finally-made-tailwindcss-work-inside-the-shadow-dom-a-real-case-study-5gkl)
- [Tailwind v4 box-shadow and @property in shadow DOM](https://github.1485827954.workers.dev/tailwindlabs/tailwindcss/discussions/16772)
- [WXT issue: @property conflicts between Tailwind v4 and v3](https://www.goodfirstissue.org/wxt-dev/wxt/issues/1955)
- [Adobe shadow DOM CSS support: @property](https://shadow-dom-css.adobe.com/features/at-property)
- [customElements null in content scripts](https://kiwix.lema.org/stackoverflow.com_en_all_2023-11/questions/74086193/using-webcomponents-in-chrome-extension)
- [Web Awesome compared to Shoelace](https://blog.fontawesome.com/how-does-web-awesome-stack-up-against-shoelace/)
- [Open Props](https://open-props.style/)
- [Stylelint: customize](https://stylelint.io/user-guide/customize)
- [stylelint-declaration-strict-value](https://npmjs.com/package/stylelint-declaration-strict-value)
- [Mozilla use-design-tokens rule](https://firefox-source-docs.mozilla.org/code-quality/lint/linters/stylelint-plugin-mozilla/rules/use-design-tokens.html)
- [frontend-design skill](https://tessl.io/registry/skills/github/anthropics/claude-code/frontend-design)
