---
version: alpha
name: PauseTube Pure gray
description: Calm design system for the PauseTube extension and website. Untinted gray in dark, slate in light, and one iris accent, built from Radix Colors.
colors:
  primary: "#5b5bd6"
  on-primary: "#ffffff"
  breath-exhale: "#b1a9ff"
  breath-inhale: "#e0dffe"
  status-ok: "#3e63dd"
  status-snoozed: "#ffc53d"
  on-status-snoozed: "#4f3422"
  status-over: "#e5484d"
  on-status: "#ffffff"
  snooze:
    "1": "#3e63dd"
    "4": "#6e56cf"
    "7": "#ce2c31"
    "10": "#500f1c"
  dark:
    page: "#111111"
    surface: "#222222"
    surface-raised: "#313131"
    border: "#3a3a3a"
    border-strong: "#484848"
    text: "#eeeeee"
    text-muted: "#b4b4b4"
    text-subtle: "#7b7b7b"
    accent-text: "#b1a9ff"
    accent-text-strong: "#e0dffe"
    primary-hover: "#6e6ade"
    focus: "#b1a9ff"
    danger-text: "#ff9592"
    success-text: "#3dd68c"
    scrim: "#000000e6"
    shadow: "#00000066"
  light:
    page: "#f0f0f3"
    surface: "#ffffff"
    surface-raised: "#e8e8ec"
    border: "#d9d9e0"
    border-strong: "#b9bbc6"
    text: "#1c2024"
    text-muted: "#60646c"
    text-subtle: "#80838d"
    accent-text: "#5753c6"
    accent-text-strong: "#272962"
    primary-hover: "#5151cd"
    focus: "#5753c6"
    danger-text: "#ce2c31"
    success-text: "#1a7544"
    scrim: "#1c202480"
    shadow: "#1c20241a"
typography:
  body:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
  overline:
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.1em
  label:
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
  body-sm:
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  body-lg:
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
  button:
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1.2
  title-sm:
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.2
  title:
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
  title-lg:
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.25
  stat:
    fontSize: 30px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.02em
  count:
    fontSize: 36px
    fontWeight: 200
    lineHeight: 1
  pulse:
    fontSize: 180px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.04em
  mono:
    fontFamily: '"SF Mono", Menlo, monospace'
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.5
  site-body:
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.6
  site-lede:
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.5
  site-h2:
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.3
  site-h1:
    fontSize: 40px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.02em
rounded:
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  full: 999px
spacing:
  "1": 4px
  "2": 8px
  "3": 12px
  "4": 16px
  "5": 20px
  "6": 24px
  "8": 32px
  "10": 40px
  "12": 48px
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease
  surface-enter:
    duration: 400ms
    delay: 0ms
    timingFunction: ease
  surface-exit:
    duration: 500ms
    delay: 0ms
    timingFunction: ease
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    padding: 8px 16px
  button-primary-hover:
    backgroundColor: "{colors.dark.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.dark.surface-raised}"
    textColor: "{colors.dark.text}"
    rounded: "{rounded.full}"
    padding: 8px 16px
  button-secondary-hover:
    backgroundColor: "{colors.dark.border}"
  button-quiet:
    backgroundColor: transparent
    textColor: "{colors.dark.text-muted}"
    rounded: "{rounded.full}"
  button-quiet-hover:
    textColor: "{colors.dark.accent-text}"
  card:
    backgroundColor: "{colors.dark.surface}"
    rounded: "{rounded.xl}"
    padding: 20px
  card-raised:
    backgroundColor: "{colors.dark.surface-raised}"
    rounded: "{rounded.lg}"
  input:
    backgroundColor: "{colors.dark.page}"
    textColor: "{colors.dark.text}"
    rounded: "{rounded.full}"
    padding: 8px 16px
  input-multiline:
    backgroundColor: "{colors.dark.page}"
    textColor: "{colors.dark.text}"
    rounded: "{rounded.lg}"
  toggle-on:
    backgroundColor: "{colors.primary}"
    rounded: "{rounded.full}"
  toggle-off:
    backgroundColor: "{colors.dark.border-strong}"
    rounded: "{rounded.full}"
  toast:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.text}"
    rounded: "{rounded.full}"
  chip:
    backgroundColor: "{colors.dark.surface-raised}"
    textColor: "{colors.dark.text}"
    rounded: "{rounded.full}"
  badge-dot-ok:
    backgroundColor: "{colors.status-ok}"
  badge-dot-snoozed:
    backgroundColor: "{colors.status-snoozed}"
  badge-dot-over:
    backgroundColor: "{colors.status-over}"
---

# PauseTube design system: Pure gray

This file is the source of truth for how PauseTube looks, in the extension and on the website. The tokens in the front matter are the values. The prose explains when to use them.

`pnpm tokens` reads the front matter and writes the CSS and JavaScript files that the code uses. Do not edit the generated files by hand.

## Overview

PauseTube adds a pause to YouTube. The interface feels calm, cool, and quiet. It is friction without shame: it slows the user down, but it never scolds.

The UI always sits next to YouTube, which is neutral gray with red for action. PauseTube keeps its layers neutral and puts its one iris accent on the actions, so the main choice is the most colorful thing on the screen. Red means "YouTube is winning" in this product, so red appears only when the user is past the gate.

The component style is "Pill": every control is fully round, and cards are tonal fills with no border. Round shapes read as soft and calm, and the chips, badge, and toast were already pills.

The YouTube overlays are always dark, because they cover a video behind a dark scrim. The popup, options, debug, and gallery pages and the website follow the system setting, light or dark. A page opts in with `<html data-pt-theme="auto">`. There is no theme setting: a setting that changed the pages but not the overlays would look broken, and the system setting is the choice the user already made.

## Colors

All values come from Radix Colors: Gray for the dark neutrals, Slate for the light neutrals, Iris for the accent, and Indigo, Amber, Red, Violet, and Green for status. Each Radix scale has 12 steps, and each step has a job: steps 1 and 2 are backgrounds, 3 to 5 are component backgrounds, 6 to 8 are borders, 9 and 10 are solid fills, and 11 and 12 are text.

- Primary (`primary`, Iris 9): the one accent. Use it for the main action on a screen and for selected states. One primary button per view.
- Page (`page`, Gray 1 in dark, Slate 3 in light): the page background and the background of text fields.
- Surface (`surface`, Gray 3 in dark, white in light): cards, panels, the gate, and the popup background.
- Surface raised (`surface-raised`, Gray 5 in dark, Slate 4 in light): items that sit on a card, such as stat tiles and chips, and the fill of secondary buttons.
- Border (`border`, Gray 6 in dark, Slate 6 in light) and border strong (`border-strong`, Gray 7 in dark, Slate 8 in light): hairlines and the hover state of outlined controls.
- Text (`text`, step 12), text muted (`text-muted`, step 11), and text subtle (`text-subtle`, step 10), from Gray in dark and Slate in light: three levels of text. Text subtle is below 4.5:1 on the page and raised layers. Use it only for placeholders and minor details, never for a button label or anything the user must read.
- Accent text (`accent-text`, Iris 11): links, section headings, and the intent reminder.
- Breath colors (`breath-exhale`, `breath-inhale`): the breathing orb only.
- Status colors: `status-ok` (blue) is time left before the gate, `status-snoozed` (amber) is borrowed time, and `status-over` (red) is time past the gate.
- Snooze ramp (`snooze.1` to `snooze.10`): the toolbar badge color for 1 to 10 snoozes. It blends from blue through violet and red to red-black.

Mode-dependent colors live in the `dark` and `light` groups. Both groups use the same names, so one CSS rule works in both modes.

## Typography

The font is the system font stack. MV3 extensions cannot load remote fonts, and the system font loads at once on YouTube.

- `body` (15px) is the default text in the extension. Light text on a dark background looks thinner than dark text on white, so the extension sizes are one step larger than a light UI needs.
- `caption`, `label`, and `body-sm` are for help text, units, and small controls.
- `overline` (12px) is for small uppercase section headings. Use it with `text-transform: uppercase`. Do not make it smaller: uppercase text is harder to read than sentence case.
- `title-sm`, `title`, and `title-lg` are headings in the overlays and pages.
- `stat`, `count`, and `pulse` are the large numbers on the gate, the breathing count, and the minute pulse.
- `mono` is for raw values on the debug page.
- The `site-` tokens are for the website only, which uses a larger reading size.

All sizes are in px. A `rem` value on YouTube scales from YouTube's root font size, not from ours.

## Layout

Spacing uses a 4px base. The tokens `space-1` to `space-12` are multiples of 4px. The popup is 280px wide. The options page is a 560px column. The gate card is 360px wide. The website is a 680px column.

## Elevation & Depth

Depth comes from tonal layers: page, then surface, then surface raised. In dark mode each layer is lighter than the one below: page Gray 1, surface Gray 3, surface raised Gray 5. In light mode the surface is white, and the page and surface raised are light grays (Slate 3 and Slate 4), so a raised item on a card is a step darker than the card. Cards have no border: the fill alone separates them from the layer below. Shadows use the `shadow` color and only appear on floating overlays: the gate, the intent card, the toast, the badge, and the intent reminder.

The badge, the toast, and the intent reminder float straight on YouTube, which can be any color. These three keep a 1px `border` hairline so that their edge always shows.

## Shapes

- `rounded.full`: every control. Buttons, inputs, selects, chips, toggles, the badge, the toast, and the intent reminder.
- `rounded.xl` (16px): cards, such as the gate, the intent card, and the settings panels.
- `rounded.lg` (12px): items on a card, such as stat tiles, and text areas, because a pill cannot hold many lines.
- `rounded.sm` (6px) and `rounded.md` (8px): not used by the components. Do not use them for a control.

### App icon

The icon is the Pill tile: a `primary` square with a 40/128 corner radius and two `on-primary` pause bars. The source is `icons/icon.svg`. Run `pnpm icons` to write the toolbar PNGs (16, 32, 48 and 128 px) and `site/icon.svg`. The bars sit on whole pixels at every size, so keep their x positions at multiples of 8 in the 128 grid. Do not add a second color or a border. The toolbar badge draws the snooze count on top of the icon.

## Motion & Micro-interaction

Hover and focus changes on controls use `state-change` (150ms). Every control with a hover state has a transition. A calm thumbnail sharpens and blurs with `surface-enter` (400ms), because a blur that snaps reads as a flicker. Phases that appear, such as the snooze choices, use `surface-enter`. The toast fades out with `surface-exit`. The breathing animation takes its timing from the user's settings. Honor `prefers-reduced-motion`: the breathing rings do not show when it is set, and the thumbnail and paused-video filters change at once.

## Voice & Content Strategy

- Tone: calm, direct, and kind. No exclamation marks. No guilt.
- Sentence case for all headings, buttons, and labels.
- Buttons name the outcome: "I'm done", "3 more min", "Close tab", "Watch anyway".
- Numbers are exact: "12 min here", "2 snoozes".

## Components

The components live in `assets/components.css`. Every surface imports it: the popup, the options, debug, and gallery pages, and the YouTube overlays. A component class starts with `pt-`. Page CSS adds layout only, such as margins, widths, and positions, and never restyles a component.

To see every component in every state, open the gallery page (`gallery.html`, linked from the debug page). After a UI change, take a screenshot of it.

| Class | Use |
|---|---|
| `pt-button` | Secondary button: `surface-raised` fill, `text` color, `border` fill on hover. |
| `pt-button--primary` | The one main action in a view: `primary` fill, `on-primary` text, `primary-hover` on hover. |
| `pt-button--quiet` | The softest choice, such as "Cancel session" or "Just browsing": no fill, `text-muted` text, `accent-text` on hover. |
| `pt-button--sm`, `pt-button--lg`, `pt-button--block` | Sizes, and full width. |
| `pt-input` | Text, number, and select fields: `page` fill, `border-strong` outline, `primary` outline on focus. Sizes `pt-input--sm` and `pt-input--lg`. |
| `pt-input--multiline` | A text area. It uses `rounded.lg`. |
| `pt-card` | A panel: `surface` fill, `rounded.xl`, no border. |
| `pt-card--raised` | An item on a card: `surface-raised` fill, `rounded.lg`. |
| `pt-card--floating` | A card over YouTube. It adds a shadow. |
| `pt-chip`, `pt-chip-remove`, `pt-chip--add` | Minute chips on the options page. |
| `pt-toggle` | An on and off switch, on an `input type="checkbox"`. |
| `pt-overline` | A small uppercase heading in `accent-text`. |
| `pt-dot`, `--ok`, `--snoozed`, `--over` | A status dot in `status-ok`, `status-snoozed`, or `status-over`. The over dot pulses. |
| `pt-badge`, `pt-toast` | Pills that float over YouTube. |

Rules for the components:

- The gate's "I'm done" button is the restful choice and the most prominent one. It is `pt-button--primary pt-button--lg`. The snooze choices are secondary, and "Cancel session" is quiet.
- Use one primary button per view.
- Focus ring: every control shows a 2px `focus` outline with a 2px offset when it has keyboard focus. The gate and the intent card show it on any focus, because the gate moves focus to "I'm done" by code.
- Disabled controls have 45% opacity and a `not-allowed` cursor.
- Do not put text on `status-over`: white text on it is below 4.5:1.
- The gallery uses `data-pt-state="hover"` (or `focus`, `active`) to force a state. Do not use it in product code.

## Do's and Don'ts

- Do use only the `--pt-*` tokens in CSS. A raw hex value or an `rgb()` call fails the lint.
- Do use the semantic names (`surface`, `text-muted`). Do not pick a color because of how it looks.
- Do use `color-mix(in srgb, var(--pt-color-...) N%, transparent)` when you need a see-through color.
- Do use px. Do not use `rem` or `em` for sizes.
- Do not use red for decoration or for a normal action. Red means past the gate.
- Do not add a second accent hue.
- Do not add a new token in CSS. Add it here, then run `pnpm tokens`.
- Do use a `pt-` component before you write a new button, field, or card. If a new component is necessary, add it to `assets/components.css` and to the gallery page.
- Do not give a control a corner radius other than `rounded.full`.
