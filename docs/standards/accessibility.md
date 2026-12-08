# ♿ Accessibility

What the site already gets right, what it gets wrong with measured numbers, and
the checks that belong in a review. Contrast ratios below were computed from the
token values in `globals.css` on 2026-12-08 (WCAG 2.1 relative luminance).

## Already right

- `<html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>` on every page — a
  real language and direction, not a guess from the URL.
- One `<h1>` per page: `PageHero` renders it on 18 routes, the tour and legal pages
  render their own.
- A global `:focus-visible` ring (`ring-2 ring-brand ring-offset-2`), so keyboard
  focus is visible without touching each component.
- `prefers-reduced-motion: reduce` collapses every animation and transition to
  0.01ms, including the custom keyframes.
- `Header` sets `aria-expanded` on the desktop dropdown button and on the mobile
  toggle, `aria-label` on both navs, and `aria-label` on the logo link. Copy that
  pattern for any new disclosure.
- Colour is never the only signal in the forms: required fields carry a visible
  `*` plus a `requiredNote` line, and errors are text, not a red border alone.
- Every `<Image>` has an `alt` (13 of 13; the one raw `<img>` in `gallery.tsx` has
  one too).

## Wrong, measured

### Contrast below 4.5:1 on text people actually read

| Pair | Ratio | Verdict |
| --- | --- | --- |
| `ink` `#474747` on white | 9.29 | pass |
| `ink-heading` `#394c47` on white | 9.14 | pass |
| `ink-muted` `#758a87` on white | **3.66** | fails for body text, passes only at ≥24px (or ≥18.66px bold) |
| `ink-muted` on `surface-soft` `#f5f7f7` | **3.40** | fails |
| `ink-subtle` `#9e9e9e` on white | **2.68** | fails; used for captions and form placeholders |
| `brand` `#509baa` on white | **3.18** | fails for links and small text |
| `brand-light` `#5cafc1` on white | **2.51** | fails everywhere |
| white on `brand` (`.btn-primary`) | **3.18** | fails: the button label is 14px semibold |
| `destructive` `#dc2828` on white | 4.80 | pass |

`ink-muted` is the second most common text colour on the site (`text-ink-muted`
appears on nearly every marketing section) and it is the one that fails. Either
darken it (about `172 10% 38%` reaches 4.5:1 on white) or reserve it for text at
24px and above. `.btn-primary` needs `--brand-dark` as its background (or a
darker brand for button use only) to clear 4.5:1 with white text.

This is a token-level fix: change the value in `globals.css`, and every page
follows.

### Form labels are not associated with their inputs

`request-form.tsx` and `contact-form.tsx` render `<label className="label-modern">`
with no `htmlFor`, and their inputs have no `id`. A screen reader announces an
unlabelled edit field. `login/page.tsx` gets this right (three `htmlFor`
attributes), so the pattern exists in the repo. Add `id` to the input and
`htmlFor` to the label, or wrap the input inside the label.

### The forms do not report errors accessibly

`request-form.tsx` renders its error paragraph with no `role="alert"` or
`aria-live`, and moves focus nowhere, so a keyboard or screen-reader user gets no
announcement when submission fails. The success state replaces the whole form,
which is also silent.

### The tour page's date-less inputs and the language switcher

`LangSwitcher` is a client component that navigates on pick; check that it exposes
the current locale (`aria-current` or a checked state) — it does not today. A
language switcher that looks identical in every locale is a navigation trap.

### No skip link

There is no "skip to content" link. `Header` is ~40 focusable elements on desktop
before the main content. One anchor at the top of `<body>` in the root layout
fixes it for every page.

## RTL specifics

Arabic is the only RTL locale, and the layout is mostly built with logical
utilities, but not everywhere:

- Absolute positioning uses physical sides: `left-4 top-4` on tour card badges,
  `-bottom-6 -right-4` on the home page's floating card. In RTL these stay
  physically left/right and break the composition. Use `start-4` / `end-4`.
- Icons that imply direction (`ArrowRight` in `ActionLink`, `ArrowUpRight`) are not
  mirrored. `ArrowRight` in a "read more" link points the wrong way in Arabic; add
  `rtl:rotate-180` or use a mirror-aware icon.
- `letter-spacing` is forced to 0 under `[dir="rtl"]` for anything with
  `tracking-`, which is correct for Arabic but also means a Latin-script brand
  string inside an Arabic page loses its tracking.

## What to check before shipping markup

1. Tab through the page. Every interactive element reachable, focus visible, order
   matching the visual order.
2. `aria-expanded` / `aria-controls` on every disclosure; `aria-current` on the
   active nav item.
3. Every input has a label, every image has an `alt` that describes its purpose,
   every decorative image has `alt=""`.
4. Any text under 18px is at least 4.5:1 against its background; large text 3:1.
5. `/ar`: nothing overflows, nothing mirrored wrongly, no `tracking-` reliance.
6. Dark mode: same checks against the dark tokens.
7. Zoom to 200% and 320px wide: no horizontal scroll.

## Tooling

There is no automated accessibility check in this repository — no `eslint-plugin-jsx-a11y`
beyond what `next/core-web-vitals` includes, no axe run, no Lighthouse budget in
CI. The cheapest real improvement is `eslint-plugin-jsx-a11y` in
`.eslintrc.json` plus running Lighthouse by hand on `/en`, `/ar` and one tour page
before a release. See [testing](testing.md) for why nothing enforces this today.
