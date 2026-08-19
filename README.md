# mobile-crm

React Native (Expo) CRM app, built from the Figma file
[`xhjUsJeS1VGWiMoAiqVi0D`](https://www.figma.com/design/xhjUsJeS1VGWiMoAiqVi0D) ("CRM — Dense Data
Patterns"). Ships as a native app (iOS/Android) and as a static `react-native-web` build for
browser demos.

**Status:** full app — token pipeline, navigation shell, the ContactRow / StagePill / FilterChip /
TableCell / Sheet / Avatar / GroupHeader / TagPill / Button / SkeletonRow component library
(mirroring the Figma component set 1:1), and all three real screens (ContactList, ContactsTable,
AZDirectory) with filters, empty/error/loading/no-results states, and a11y throughout.

## Stack

- Expo SDK 57, TypeScript (strict), `expo-router` (file-based navigation)
- `react-native-web` for the browser build
- Zustand for the shared filter store
- Jest (`jest-expo` preset) for unit tests

## Run

```bash
npm install
npm run web         # browser, via Metro's web dev server (hot reload on)
npm run ios          # requires macOS/Xcode
npm run android       # requires an Android SDK/emulator
```

`npm run web:ci` is the same dev server with `CI=1` (no watch mode) — used for scripted/headless
verification, not for day-to-day development.

## Data providers

The app has one data seam ([lib/contactsProvider.ts](lib/contactsProvider.ts)), selected at build
time:

- **demo** (default, env unset) — bundled seed dataset; fully self-contained.
- **remote** — fetches a versioned contract endpoint
  ([contracts/contact.v1.ts](contracts/contact.v1.ts)); every response is schema-validated.

```bash
npm run mock:contacts   # mock contract endpoint on :8090 (golden fixture)
npm run web:remote      # app in remote mode against the mock
```

Integrators: see [INTEGRATION.md](INTEGRATION.md) (contract spec + Morning mapping guidance) and
[DELIVERY.md](DELIVERY.md) (package contents and scope).

## Screens

- **Contacts** (`/`) — grouped list (group by last-contacted / stage / company), inline row
  expansion with a full detail block + quick actions, per `ContactRow`'s Default/Pressed/Expanded
  states.
- **Table** (`/table`) — 12-column dense table built from `TableCell`, sticky header
  (`stickyHeaderIndices`) and a sticky first (Name) column via a synced-scroll frozen-pane layout
  — pure React Native primitives, no web-only CSS trick, so it works the same on native.
- **A–Z** (`/directory`) — `SectionList` grouped by first letter with a draggable alphabet index
  rail (`#` bucket for non-letter leads).

Every screen shares one Zustand filter store (`store/filterStore.ts`, predicate logic in
`lib/filterContacts.ts`) surfaced through the `FiltersSheet` bottom sheet (Figma's `Sheet`
`Filter` variant), and a small dev-only state switcher (Live/Loading/Error/Empty) so every list
state is reachable without a backend.

## Design tokens

`theme/tokens.ts` is a typed export of the Figma file's two variable collections:

- **`1 · Palette`** — primitive values (colors, etc.) → `palette`
- **`2 · Theme`** — semantic roles per mode (Light/Dark) → `theme.light` / `theme.dark`, typed as
  `ThemeTokens`

Consume tokens through the semantic API only (`tokens.onSurfaceMuted`), never primitives directly —
that's what keeps light/dark and any future re-theme a one-file change. `theme/ThemeProvider.tsx`
resolves the active scheme from `useColorScheme()` with a manual override (see the in-app
System/Light/Dark toggle on every placeholder screen), via the pure `resolveColorScheme()` helper
in `theme/resolveColorScheme.ts` (unit tested in `__tests__/tokens.test.ts`).

### Re-syncing tokens from Figma

`theme/tokens.ts` currently ships as a **manual snapshot** (see the file header) pulled from a
sample of frames — it's missing the palette primitives and a couple of rarely-used roles. To pull
the authoritative, complete set via the Figma REST API:

1. Create a personal access token: figma.com → account settings → *Personal access tokens*.
2. Copy `.env.example` to `.env` and set `FIGMA_API_TOKEN` (the `FIGMA_FILE_KEY` default already
   points at the CRM file).
3. Run:

   ```bash
   node --env-file=.env scripts/sync-tokens.mjs
   ```

   This overwrites `theme/tokens.ts` with a fresh pull, preserving the palette/theme collection
   split and resolving `2 · Theme`'s variable aliases against `1 · Palette`.

## Tests

```bash
npm test          # jest
npm run typecheck # tsc --noEmit
```

## Web build & deployment

```bash
npm run build:web   # expo export --platform web -> dist/
npm run deploy:crm  # build + stage into the site worker + wrangler deploy
```

**Live at https://miriamrteller.com/crm.** The app is served under the `/crm` subpath
(`experiments.baseUrl` in [app.json](app.json)) as part of the existing `miriamrteller-com`
Cloudflare Worker — there is no separate CRM deployment. `npm run deploy:crm` rebuilds the
static export, copies `dist/` into the site repo's `public/crm/`
(`C:\Users\Reuven\Downloads\miriamrteller-site`, path configured in
[scripts/deploy-crm.mjs](scripts/deploy-crm.mjs)), and runs `npx wrangler deploy` there using
that machine's authenticated wrangler login. Deep links (`/crm/table`, `/crm/directory`) work on
hard refresh because the export is statically rendered per route and Workers assets serve
`x.html` for `/x`. Note `baseUrl` only affects exports — local dev (`npm run web`) still serves
from `/`.
