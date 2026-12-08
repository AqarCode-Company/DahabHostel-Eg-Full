# ✂️ Organization and splitting

How the repository, the apps, the folders and the features are divided; when a
file or a component has to be split; and what things are called. Sizes below are
line counts measured on 2026-12-08 with `wc -l`.

## Three levels of division

1. **Deployable.** One per runtime: site, API, dashboard. Nothing is shared
   between them except the database contract. A shared TypeScript package would
   have to be justified; today there is none, and the site and the API duplicate
   nothing that matters.
2. **App.** Inside `frontend/web`: routing (`app/[locale]/`), UI
   (`app/_components/`), content (`app/_data/`), logic (`app/_lib/`),
   infrastructure (`utils/supabase/`). Inside `backend`: the four layers.
3. **Feature.** A route folder, or a folder in `DahabHostel.Application`, is the
   unit of work. A feature may own components, a data module and a service; it
   may not reach into another feature's internals.

## When to split a file

Split when one of these is true, not because a number felt large.

| Signal | Threshold used here | Why |
| --- | --- | --- |
| Two reasons to change | the file holds both a rule and its presentation | a copy change should not force a re-read of a rule |
| File length | over ~250 lines of hand-written code | `app/_lib/localized-data.ts` is 693 and is the worst offender; `app/_components/dahab/header.tsx` is 372 |
| More than one exported component | any | one component per file is the convention and it holds everywhere except `dahab/ui.tsx`, which holds `PageHero`, `SectionTitle` and `ActionLink` |
| Copy in code | any user-facing string outside `messages/` | the string cannot be translated where it sits |
| Prop count | over 5 props, or a prop used only to switch behaviour | split into two components instead of a boolean |

Do **not** split because a folder "feels empty", or to make a diff smaller. A
component spread over three files that are always read together is worse than one
file.

## Content modules

`app/_data/` holds the runtime content. Tours are split across `tours-a.ts`,
`tours-b.ts`, `tours-c.ts`, `tours-d.ts` and `tours-more.ts`, which is a split by
volume: adding a tour means guessing which file still has room. Split by subject
instead — one file per region (`tours/giza.ts`, `tours/aswan-luxor.ts`,
`tours/red-sea.ts`) with an `index.ts` that concatenates and types them. The
change is safe because `app/_data/index.ts` is the only import surface for pages.

`app/_lib/localized-data.ts` (693 lines) is the other one. It maps tour and room
slugs to `en/ar/es/fr` overrides in code, next to `messages/`, which does the
same job for UI copy. The honest fix is one source for both: tour copy in
`messages/<locale>/tours.json`, the slug list in `_data`. Until then, know that a
tour exists in two places and both have to change together.

## When to split a component

- A component that renders both a form and its success state, where the success
  state has its own layout: split. `request-form.tsx` keeps both today.
- A component that owns both layout and data fetching: split, and keep the fetch
  in a server component.
- A component over ~200 lines with more than two `useState` calls that change
  together: extract a hook into `app/_hooks/` and keep the markup.
- A component used by exactly one page that takes more than five props: it is
  page-specific, so move it next to the page in a private `_components/` folder
  inside the route, not into the shared `dahab/` folder.

## Naming

| Thing | Rule | Existing example | Counter-example in the repo |
| --- | --- | --- | --- |
| Route | the public URL, kebab-case | `airport-pickup-service/` | — |
| Component file | kebab-case, one component | `select-field.tsx` | `ui.tsx` holds three |
| Hook | `use-x.ts` | `use-cache.ts` | — |
| Data module | the noun it holds | `rooms.ts`, `fees.ts` | `tours-more.ts` |
| Constant | `SCREAMING_SNAKE`, in `_lib/constants.ts` or `_config/` | `ITEMS_PER_PAGE` | values declared inline in components |
| C# service | `<Area>Service` | `RequestInboxService` | — |
| C# DTO | `<Thing>Dto` in the area's `*Dtos.cs` | `BookingRequestDto` | — |
| Branch | `type/short-slug` | `docs/engineering-playbook` | — |
| Commit | Conventional Commits, imperative, lowercase | `fix: correct the sitemap host` | — |

## Monorepo relations

The three apps are siblings, not a workspace. Concretely:

- No package is shared through a lockfile. `frontend/web/pnpm-lock.yaml` covers
  the site only.
- The dashboard will have its own `package.json` and lockfile. Do not hoist it
  into a workspace to "share types": the API's JSON contract is the shared thing,
  and `docs/api.md` is where it is written down.
- The API does not serve the site's assets, and the site does not call the API
  today. That is deliberate (`docs/decisions.md` §8), not an oversight to fix in
  passing.
- `.github/workflows/ci.yml` scopes each job with `defaults.run.working-directory`,
  which is what makes three apps in one repository workable. Keep that shape when
  the dashboard arrives: a third job, its own working directory, no path filters.

## Dividing a new feature

The order that keeps a change reviewable:

1. Data: the table, or the typed module.
2. Rule: where the rule lives (`Domain` for the API, `_lib` for the site).
3. Surface: the endpoint or the page.
4. Copy: `messages/en` first, then `ar`, `fr`, `es`.
5. Docs: the file that owns the subject, in the same pull request.

If step 3 needs step 1 changed in a way that breaks step 2, stop and split the
pull request. Two features in one diff is how the `frontend` → `frontend/web`
move turned into a Vercel incident.
