# 🎨 Styling and design tokens

The real values, where they live, and the rules that keep a page from drifting.
Everything here is quoted from `frontend/web/app/[locale]/globals.css` and
`frontend/web/tailwind.config.ts` as they stand on 2026-12-08.

## Where the tokens live

Two files, one direction:

1. `app/[locale]/globals.css` declares CSS custom properties in `:root` and
   `.dark`. This is the only place a colour, radius or font is defined.
2. `tailwind.config.ts` maps them into utilities with
   `hsl(var(--token) / <alpha-value>)`, so `bg-brand/40` and `text-ink-muted`
   work and still respond to dark mode.

A component uses the utility. It never writes a hex value, an `rgb()`, or an
arbitrary colour.

## Colour tokens

Values are `hsl()` channel triples without the wrapper.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--brand` | `190 36% 49%` | `188 48% 56%` | primary actions, links, accents |
| `--brand-light` | `191 45% 56%` | `187 55% 68%` | gradient end, hover on dark |
| `--brand-dark` | `190 35% 41%` | `188 42% 46%` | pressed state |
| `--brand-soft` | `188 48% 95%` | `190 32% 16%` | tinted backgrounds, active nav pill |
| `--ink` | `0 0% 28%` | `200 14% 84%` | body text |
| `--ink-heading` | `165 14% 26%` | `180 22% 95%` | headings |
| `--ink-muted` | `172 8% 50%` | `195 10% 66%` | secondary text |
| `--ink-subtle` | `0 0% 62%` | `198 8% 52%` | captions, placeholders |
| `--ink-inverse` | `0 0% 100%` | `200 24% 9%` | text on dark surfaces |
| `--surface` | `0 0% 100%` | `200 20% 10%` | page and card background |
| `--surface-soft` | `180 12% 97%` | `200 17% 13%` | alternating section background |
| `--surface-raised` | `0 0% 100%` | `200 16% 16%` | dropdowns, popovers |
| `--surface-dark` | `195 40% 8%` | `200 24% 6%` | full-bleed dark bands |
| `--line` | `0 0% 91%` | `200 12% 21%` | default border |
| `--line-strong` | `0 0% 82%` | `200 12% 30%` | input borders, dividers |
| `--star` | `38 92% 50%` | `40 94% 56%` | rating stars |
| `--success` | `152 69% 40%` | `152 60% 48%` | confirmations |
| `--destructive` | `0 72% 51%` | `0 62% 45%` | errors |

The shadcn aliases (`--primary`, `--secondary`, `--muted`, `--accent`,
`--popover`, `--card`, `--border`, `--input`, `--ring`, `--foreground`,
`--background`) are also defined, and they mostly mirror the brand set:
`--primary` is `190 36% 49%` in light and `188 48% 56%` in dark. Prefer the
semantic name (`bg-brand`, `text-ink-muted`) over the shadcn alias in site code;
the aliases exist for the `ui/` primitives.

## Radius

```ts
borderRadius: {
  lg: "var(--radius)",                  // 1rem
  md: "calc(var(--radius) - 4px)",      // 12px
  sm: "calc(var(--radius) - 8px)",      // 8px
  "4xl": "2rem",
}
```

`--radius: 1rem` is the base. The scale stops at `4xl`, and pages that need a
larger curve write `rounded-[2rem]` or `rounded-[2.5rem]` (both appear on the home
page). Pick from the scale; if a third arbitrary radius shows up, add a token.

## Shadows

| Utility | Value |
| --- | --- |
| `shadow-soft` | `0 1px 2px rgba(15,23,42,.04), 0 8px 24px -12px rgba(15,23,42,.18)` |
| `shadow-card` | `0 1px 3px rgba(15,23,42,.05), 0 16px 40px -20px rgba(15,23,42,.25)` |
| `shadow-lift` | `0 20px 50px -20px rgba(15,23,42,.35)` |
| `shadow-glow` | `0 10px 40px -10px hsl(var(--brand) / .55)` |

These four are the whole elevation language. `shadow-xs`, `shadow-md` and
`shadow-2xl` appear in components (`header.tsx` uses `shadow-xs` twice, the
dropdown uses `shadow-2xl`); `shadow-xs` is not a Tailwind 3 class and does
nothing, and the others are Tailwind defaults that ignore the palette. Replace
them with `shadow-soft` / `shadow-card` / `shadow-lift`.

## Spacing

There is **no custom spacing scale**. Everything comes from Tailwind's default
(`p-1` = 0.25rem … `p-96`), which means the spacing rhythm is whatever the author
picked. Two named patterns carry the page rhythm and should be the default:

| Class | Definition | Use |
| --- | --- | --- |
| `.container-page` | `mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10` | every page section's inner wrapper |
| `.section-pad` | `py-14 sm:py-20 lg:py-24` | vertical rhythm between sections |

Inside a card the repo uses `p-6`, `p-5`, `p-4`, `px-5 py-4` — pick `p-6` for
card bodies and `p-4`/`p-5` for compact tiles, and do not introduce a fourth.

**Where the repo breaks the rule:** 98 arbitrary pixel values in `.tsx` files
(`text-[15px]`, `text-[13.5px]`, `h-[74px]`, `min-h-[78vh]`, `tracking-[0.22em]`,
`gap-[3px]`). Each one is a value that cannot respond to a theme change and does
not exist in any scale. Replace with the nearest scale step when you touch the
line; do not add more.

## Typography

Three font stacks, declared as CSS variables and consumed by the Tailwind
`fontFamily` entries:

```css
--font-sans: "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif;
--font-display: "Sora", "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif;
--font-arabic: "Noto Sans Arabic", Tahoma, "Segoe UI", Arial, sans-serif;
```

**Where the repo breaks the rule:** no font file is loaded anywhere. There is no
`next/font` call, no `@font-face`, and no `fonts.googleapis.com` link, so the
three named families never arrive and every page renders in the fallback
(`Segoe UI` on Windows, `Arial` elsewhere, `Tahoma` for Arabic). The comment above
the variables says this is deliberate ("Keep production builds independent from
Google Fonts availability"), but the effect is that the intended type is not the
type users see. Either self-host the three families with `next/font/local` or
change the comment and delete the unused names.

Type scale in use:

| Role | Class | Size |
| --- | --- | --- |
| Page hero | `font-display text-4xl sm:text-5xl lg:text-6xl` | 36/48/60px |
| Section heading | `.heading-display` → `text-3xl sm:text-4xl lg:text-[2.75rem]` | 30/36/44px |
| Card title | `font-display text-lg` | 18px |
| Body | inherited, `text-[15px]` on marketing sections | 15px |
| Eyebrow | `.eyebrow` → `text-xs font-bold uppercase tracking-[0.22em]` | 12px |

## The component classes

Defined in `@layer components` in `globals.css`. Use them; do not rebuild them per
page:

`.container-page` · `.section-pad` · `.eyebrow` · `.heading-display` ·
`.ring-subtle` (`ring-1 ring-black/5 dark:ring-white/10`) · `.card-subtle` ·
`.card-modern` · `.card-hover` · `.btn` · `.btn-primary` · `.btn-outline` ·
`.input-modern` · `.label-modern` · `.link-brand` · `.surface-grid` · `.divider`

A form field is `className="input-modern"` with a `label-modern` above it; that
pair is the whole form styling language, and `request-form.tsx` already aliases
them to `const input = "input-modern"`.

## Dark mode

- Strategy: `darkMode: ["class"]`, driven by `next-themes` with
  `defaultTheme="system"` in `app/[locale]/layout.tsx`.
- A blocking inline script in the layout's `<head>` reads `localStorage.theme`
  and sets the class before paint, so there is no flash. Keep it if you touch the
  layout.
- `color-scheme` is set per theme in `globals.css`, which is what makes native
  controls and scrollbars match.
- `themeColor` in `layout.tsx` is hardcoded (`#5199a8` light, `#0b1418` dark).
  Those are the brand values in hex; if `--brand` changes, change these two by
  hand or they drift.
- Any new surface needs a `dark:` counterpart. A component that only looks right
  in light mode is not done.

## RTL and Arabic

Arabic is the only RTL locale of the four (`en`, `ar`, `fr`, `es`). The layout
sets `<html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>`, and the body
gets `font-arabic` for `ar`.

`globals.css` then enforces, under `[dir="rtl"]`:

- `--font-sans` and `--font-display` both switch to `--font-arabic`, so a
  `font-display` heading in Arabic still uses the Arabic face.
- `letter-spacing: 0 !important` on anything with `tracking-`, plus `.eyebrow`,
  `.heading-display` and `.btn`, because letter-spacing breaks cursive joins.
- `line-height: 1.35` on headings for ascenders and diacritics.
- `font-feature-settings: "liga" 1, "calt" 1`.

Rules that follow from that:

- Use logical utilities: `ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`. The repo does
  this in `our-tours/[slug]/page.tsx` (`ms-6` on the itinerary list) and gets it
  wrong with `left-4`/`right-4` in absolute badges, which stay on the physical
  side in RTL.
- Never rely on `tracking-` for a visual effect; it is zeroed in Arabic.
- Test every layout change in `/ar` before opening the pull request. The pull
  request template asks for a screenshot.

## Motion

`prefers-reduced-motion: reduce` collapses every animation and transition to
0.01ms globally. Custom keyframes (`fade-up`, `fade-in`, `float`, `shimmer`,
`accordion-*`) are declared in `tailwind.config.ts` and are all covered by that
rule. Do not add a JS-driven animation that bypasses it.

## The rules, condensed

1. A colour comes from a token. No hex in a component.
2. A radius comes from the scale. `rounded-[2.5rem]` is the existing exception,
   not the pattern.
3. Elevation is one of the four shadows.
4. Vertical rhythm is `.section-pad`; horizontal is `.container-page`.
5. Type is one of the five roles above.
6. `dark:` for every surface; `ms/me/ps/pe` for every offset.
7. No new arbitrary value. If the scale genuinely lacks the step, add the token
   to `tailwind.config.ts` in the same pull request.
