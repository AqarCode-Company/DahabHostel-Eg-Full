# 🧱 Components

How the UI is divided, which folder a component belongs in, and what the current
set actually does. File sizes are from `wc -l` on 2026-12-08.

## The four folders

| Folder | Holds | Imported by | State today |
| --- | --- | --- | --- |
| `app/_components/dahab/` | the site's own components: `header`, `footer`, `ui.tsx` (PageHero, SectionTitle, ActionLink, Container), `contact-form`, `request-form`, `select-field`, `gallery`, `lang-switcher`, `theme-toggle` | every page | in use, the real component library |
| `app/_components/shared/` | cross-cutting pieces: `json-ld`, `cookie-consent`, `recovery-screen`, `error-boundary`, `empty-state`, `network-error`, `optimized-section`, `performance-optimizer` | layout, error and not-found files | 3 of 8 used |
| `app/_components/providers/` | `theme-provider` (next-themes) | root layout | in use |
| `app/_components/ui/` | 46 shadcn/Radix primitives | nothing | **unused** |

`app/_components/sidebar-nav-item.tsx` sits loose at the root of `_components`
and is imported by nothing. Delete it or move it into a folder.

Both `dahab/index.ts` and `shared/index.ts` are barrels: a page imports
`{ Header, Footer, PageHero } from "@/app/_components/dahab"`. Keep the barrel
current when you add a component, or the import path becomes a guess.

## What is actually used

Used: `Header`, `Footer`, `PageHero`, `SectionTitle`, `ActionLink`, `Container`,
`ContactForm`, `RequestForm`, `SelectField`, `GalleryGrid`, `LangSwitcher`,
`ThemeToggle`, `JsonLd`, `CookieConsent`, `RecoveryScreen`, `ThemeProvider`.

Not used anywhere: all 46 files in `ui/`, `ErrorBoundary`, `EmptyState`,
`NetworkError`, `OptimizedSection`, `PerformanceOptimizer`, `SidebarNavItem`.

That is roughly 5,000 lines of component code that no route renders. The honest
choice is one of two, in one pull request:

1. **Adopt** `ui/`: fix `components.json` (its aliases point at `@/components` and
   `@/lib/utils`; the real paths are `app/_components` and `app/_lib/utils`), then
   move the site's buttons and inputs onto `Button` and `Input` instead of
   `.btn-primary` and `.input-modern`.
2. **Delete** `ui/` and the five unused `shared/` components, and keep the
   `.btn` / `.input-modern` utility classes as the only component layer.

What must not continue is a third option where the folder stays, unused, and each
new page adds another one-off component next to it.

## Composition rules

### Header and Footer are per page, not per layout

`app/[locale]/layout.tsx` renders the providers, `CookieConsent`, the `Toaster`
and the theme script. It does **not** render `Header` or `Footer`; 21 page files
do it themselves:

```tsx
<>
  <Header />
  <main>…</main>
  <Footer />
</>
```

Consequence: a new page that forgets them renders bare, and there is no single
place to add a banner. Either follow the pattern exactly, or make the move to
layout-level chrome as its own change (it will touch every page and needs an
exception for the confirmation pages, which have no header today).

### Client components are leaves

24 files carry `"use client"`. The rule: a component becomes a client component
only when it needs state, an effect, or an event handler, and it stays small.
`Header` is the exception that proves the cost — 372 lines, all client, because it
owns four pieces of state (mobile menu, active dropdown, expanded mobile group,
scrolled) plus a hover timeout.

If you touch `Header`, split it: `header.tsx` keeps the layout and the scrolled
state, `header-nav.tsx` owns the dropdown state, `header-mobile.tsx` owns the
drawer (it is already a nested `MobileDrawer` component inside the file).

### Props

- One object prop over five positional props.
- No boolean that switches layout. `RequestForm` takes `kind: "tour" | "booking" |
  "pickup"` and switches the table, the button copy and the fields; that is three
  components wearing one coat.
- Pass translated strings in, or call `useTranslations` inside — never pass English
  text down from a page.

### Where a page-specific component goes

If a component is used by one route and takes more than five props, put it in a
private folder beside the page (`app/[locale]/our-tours/_components/tour-card.tsx`)
rather than in `dahab/`. `dahab/` is for what at least two routes share.

## The forms

`request-form.tsx` and `contact-form.tsx` are the only interactive surface that
writes anything.

What they do today: `useState<Record<string, string>>`, native `required`
attributes, a manual `if` for the one conditional field, a `"use client"` import
of `createClient()` from `utils/supabase/client`, and
`(supabase.from(table) as any).insert(payload)`.

What a new form should do instead: a `zod` schema (the dependency is already
installed), `react-hook-form` for the field state, the typed Supabase client
without `as any`, and an error state that says what failed instead of logging to
the console. Keep the honeypot field and its quiet success path.

## Icons, images, animation

- Icons: `lucide-react`, imported per icon (`import { MapPin } from "lucide-react"`)
  and listed in `experimental.optimizePackageImports`. Never a sprite sheet or an
  inline SVG path that duplicates a Lucide icon.
- Images: `next/image` with `width`/`height` or `fill` plus `sizes`. The one
  exception is `gallery.tsx:33`, which renders a raw `<img>` and triggers the
  `@next/next/no-img-element` warning in `pnpm lint`. Fix it when you touch the
  file.
- `alt`: from the translation file or the content module, never the file name. A
  decorative image takes `alt=""`, not `alt="image"`.
- Animation: the Tailwind keyframes in `tailwind.config.ts` (`fade-up`, `float`,
  `shimmer`) or nothing. All of them respect `prefers-reduced-motion` through the
  global rule.

## A component checklist

Before a component is done:

- [ ] One component per file, kebab-case file, PascalCase export.
- [ ] Every user-visible string from `messages/`, in all four locales.
- [ ] Dark mode checked, and `/ar` checked for direction and letter-spacing.
- [ ] Keyboard reachable: a real `<button>` or `<a>`, focus visible, `aria-*` on
      the disclosure controls (`Header` sets `aria-expanded` on both the desktop
      dropdown and the mobile toggle — copy that).
- [ ] No colour, radius or shadow outside the tokens.
- [ ] No `"use client"` unless state, effect or handler is genuinely needed.
- [ ] Added to the barrel if it lives in `dahab/`.
