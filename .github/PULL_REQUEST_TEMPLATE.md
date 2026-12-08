## 📝 What and why

<!-- What changes, and what problem it solves. Link the issue: Fixes #123 -->

## 🎯 Type

- [ ] 🐛 Fix
- [ ] ✨ Feature or page
- [ ] 🌍 Translation
- [ ] ⚡ Performance
- [ ] 📝 Documentation
- [ ] 🛠️ Tooling, CI, dependencies

## 🖼️ Visual proof

<!-- Anything visual: light and dark, and `ar` as well as `en` if layout changed -->

| Light | Dark |
| --- | --- |
|  |  |

## ✅ Checks

- [ ] `pnpm typecheck` and `pnpm build` pass in `frontend/web`
- [ ] `dotnet build` and `dotnet test` pass in `backend` (if the API changed)
- [ ] `pnpm i18n:check` passes and new strings exist in all four locales
- [ ] New images went through `pnpm images:optimize`
- [ ] No secrets, no `.env.local`, no service-role key
- [ ] The docs this changes are updated in this same pull request
- [ ] Mermaid blocks, if added, render on the pull request page

## 🔍 How to review

<!-- Steps: 1. cd frontend/web && pnpm dev  2. open /en and /ar  3. ... -->
