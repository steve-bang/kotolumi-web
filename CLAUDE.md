# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

BoostJuku is a free Japanese-learning web app (zero to JLPT N5) for Vietnamese speakers. UI text and most docs are in Vietnamese. It is a Next.js static export (`output: 'export'`) on Firebase Hosting with no server: the browser talks to Firebase Auth, Firestore and Remote Config directly. `docs/api-server-plan.md` proposes changing that but is **not implemented**.

The product was renamed from Kotolumi to BoostJuku. Lowercase `kotolumi` identifiers (Firebase project ids, `localStorage` keys, the backup file's app id) are kept on purpose: renaming them would lose stored data or reject old backups. Logo assets come from `design/generators/logo.py`; render them with `BrandLogo` (`components/ui/brand-logo.tsx`).

## Commands

```bash
npm run emulators       # Auth + Firestore emulators (set NEXT_PUBLIC_USE_EMULATOR=true in .env.local)
npm run dev             # runs content:build first
npm run build           # static export to out/; also runs content:build
npm run content:build   # validate content/ and emit public/content/ (rerun after editing content)

npm run lint
npm run typecheck
npm test                # Vitest: lib/**/*.test.ts and features/**/*.test.ts (node env, .ts only)
npm run test:rules      # Firestore rules tests, starts its own emulator
npm run test:e2e        # builds against fixtures, then runs Playwright on the Hosting emulator
npm run format
```

Single tests:

```bash
npx vitest run lib/srs/leitner.test.ts -t "part of the test name"
```

For one e2e spec, reuse the `test:e2e` script from `package.json` (its build env vars matter) and change the last part to `"playwright test tests/e2e/lesson.spec.ts"`. Playwright serves `out/`, so rebuild after any source change.

CI uses Node 22 and Java 21. The Firebase emulators need JDK 21 or newer.

## Architecture

### Layers

`app/` (routing only, pages just compose) → `features/<name>/` (screens, data hooks, state machines) → `components/` (shared, domain-free UI) and `lib/` (pure logic and integrations). `stores/` holds Zustand stores and session orchestration.

`docs/conventions.md` is the rule book (naming, data conventions, Git). Its rules:

- Firestore is reached only through `lib/repo/`, and all paths come from `lib/firebase/paths.ts`.
- `features/` should not import from other features; move shared code to `lib/` or `components/`.
- `lib/srs` and `lib/streak` are pure: pass `now` in, no Firebase, no system clock.
- User-facing strings go in `lib/copy/vi.ts`.
- Thresholds, durations and limits are never literals: add a key in `lib/config/keys.ts` and a default in `defaults.ts`, then read with `useConfig` / `getConfig`. Remote Config overrides the defaults.
- Validate with Zod at boundaries (Firestore, Remote Config, content JSON, imported files) and derive types with `z.infer`.

The doc is partly out of date: ESLint does **not** enforce the layer rules (no `no-restricted-imports` is configured), and its directory tree lists things that don't exist (for example `tailwind.config.ts`, shadcn). Trust the code for layout.

### Color System

`docs/color-system.md` is the single source of truth for colour. Tokens live in `design-system/tokens/` (primitive → semantic → component), imported by `app/globals.css`.

- Use semantic or component utilities (`bg-surface`, `text-muted-foreground`, `bg-button-primary-bg`), never primitives or literal values. Tailwind's default palette is switched off.
- Do not invent colours. Reuse a token first; a new one needs a real requirement and an update to the spec.
- Keep the Teal brand `#1CA0B1`; no gradients by default; never signal state by colour alone.
- Teal 500 (`brand`) is not a text colour and not a button background under white text.
- Every colour must work in both themes. A component token that points at a primitive needs an override in `themes.css`; `lib/design/contrast.test.ts` checks text pairs. Theme choice: `lib/theme/`.
- `lib/design/colors.test.ts` fails on literal colours and unknown colour classes.

### Iconography and Motion

`docs/iconography-system.md` and `docs/motion-system.md` are the specs.

- Draw icons only with `<Icon name=… />` (`components/ui/icon.tsx`, wraps Lucide). Names describe the function; sizes are 12/16/20/24/32/40/48. No inline `<svg>`, no `✓ ✗ ›` glyphs. `lib/design/icons.test.ts` enforces this.
- Durations, easing and keyframes live only in `design-system/tokens/motion.css`. Use `duration-(--motion-*)` and the declared `animate-*` classes; `lib/design/motion.test.ts` enforces this.
- Entrance keyframes declare `from` only, so no transform is left behind. Dialogs use `useDialogMotion` to animate out.

### Type, spacing, radius, elevation

`docs/design-foundation.md` is the spec; it wins over `design/canvas/` for these four.

- Text takes a role, never a size: `text-h1`…`text-h5`, `text-body(-lg|-sm)`, `text-label`, `text-caption`, `text-overline`, `text-display`; Japanese being taught uses `text-glyph-*`. A role carries weight and line height, so don't add `leading-*`.
- Spacing steps: `0 0.5 1 2 3 4 5 6 8 10 12 16 20 24`. Page padding `p-4 sm:p-6 lg:p-8`; widths `max-w-form|reading|lesson|dashboard`.
- Radius names differ from Tailwind's: `rounded-md` 8px (buttons, inputs), `rounded-xl` 16px (cards), `rounded-2xl` 20px (modals). Shadows are `shadow-1`…`shadow-4`; borders separate, shadows lift.
- Reuse `Button`/`buttonClass` and `CARD` (`components/ui/card.ts`). Touch targets stay at least 44px.
- A new type or width token must be added to `TOKEN_NAMES` in `lib/utils/cn.ts`, or tailwind-merge drops it. `lib/design/foundation.test.ts` enforces the scales.

### Session and routes

Pages under `app/(app)/` are wrapped in `SessionGate`, which calls `bootstrapSession()` (`stores/session-bootstrap.ts`): every visitor gets an anonymous Firebase user and a profile document before anything renders. `app/(app)/(shell)/` adds the navigation shell and onboarding guard. `/`, `/terms`, `/privacy` sit outside, are the only indexable pages, and never sign anyone in.

Register, login, logout, delete and guest-to-account merge all go through `stores/session-actions.ts`; Firebase Auth calls live in `lib/firebase/auth.ts`.

Because of the static export, dynamic routes (`lesson/[code]`, `real-life/[group]/[situation]`) need `generateStaticParams`, fed by `lib/content/source.ts` from `content/`. Use `ROUTES` from `lib/routes.ts` (trailing slashes are on).

### Content pipeline

`content/` (lessons, `real-life/`, `roadmap.json`) → `scripts/build-content.ts` + `lib/content/build.ts` → versioned, immutable files plus `manifest.json` in the gitignored `public/content/` → fetched at runtime by `lib/content/loader.ts`, which falls back to the stored manifest when offline.

- `content/roadmap.json` is the only source of lesson order. Every lesson file needs exactly one entry with matching `steps`; an entry without `steps` shows as coming soon.
- Unlock state, progress and "next lesson" are computed in `lib/roadmap/roadmap-view.ts`, never stored.
- `lib/content/curriculum.test.ts` checks the real curriculum (counts, options, lesson length, audio paths).
- E2E builds use the frozen copy in `tests/fixtures/content` (`CONTENT_DIR`), so curriculum changes don't affect them.
- Set `reviewed: true` on real-life content only after a Japanese speaker has checked it. Lecture authoring: `docs/lecture-authoring.md`.

### Offline-first data

- Firestore uses a persistent multi-tab cache. A write's promise resolves only on server acknowledgement, so **the UI never awaits writes**: wrap them in `syncInBackground` (`lib/repo/write.ts`), which also feeds the sync status UI.
- Writes that must first read can be lost if the page closes; learned items are therefore queued in localStorage (`lib/repo/items-outbox.ts`) and replayed at bootstrap.
- Reads in screens go through a `use-*-data.ts` hook built on `useAsync`; the loader passed to it must be wrapped in `useCallback`.
- `lib/repo` throws `AppError` (via `mapFirebaseError`); the UI picks a message from `code` and never shows raw Firebase errors.

### Changing stored data

`firebase/firestore.rules` whitelists the keys of each subcollection under `users/{uid}`, so a new field or collection there is rejected until the rules change (add tests in `tests/rules/` with it). Also check the Zod schemas in `lib/repo/schemas.ts`, backup/merge (`lib/export/`, `lib/repo/backup.repo.ts`), account deletion, and `firestore.indexes.json` for new queries.

### Points and levels

Level is never stored: it is derived from the sum of daily `points` by `lib/journey/levels.ts` (pure). Cost of level n to n+1 is `points.level_base + points.level_step × (n − 1)`; titles start at the levels in `level.title_starts`. `useLevelUp` (`lib/journey/use-level-up.ts`) reads the total before a lesson, practice or review run and `award(points)` shows `LevelUpDialog` when the level changes. Titles are drawn by `TitleBadge` with existing colour tokens. Anti-farming is deliberately not implemented; revisit before the leaderboard.

### Feature flags

`feature.backup`, `feature.real_life` and `real_life.unlock_all` gate unfinished or hidden features (see `lib/config/defaults.ts`). E2E turns them on with `NEXT_PUBLIC_CONFIG_OVERRIDES`, which only works with the emulator.

## Other references

- `design/canvas/*.dc.html` are the screen designs (generated by `design/generators/`); UI work should match their layout and content. Colour, type, spacing and radius follow the specs above.
- `docs/deployment.md` (env vars; production deploy is a manual workflow), `docs/firebase-architecture.md` (data model), `docs/seo.md`.
