# Delivery Package — Mobile CRM v1

*Prepared for your integration manager. Author and copyright holder: Miriam Teller
(miriamrteller@gmail.com, https://miriamrteller.com). Use is governed by the LICENSE file and the
separate written agreement between the parties.*

## What you receive

1. **The application source** — this repository. React Native (Expo SDK 57), TypeScript strict,
   expo-router. Runs as an embeddable static web build and as a native iOS/Android app from the
   same codebase. Capabilities: three views (grouped list with six group-by modes, sortable
   14-column table with a show/hide/reorder column manager, A–Z directory), faceted filters +
   free-text search (case- and diacritic-insensitive), currency-aware amounts driven by the data
   contract, light/dark theming, and two build-time layout modes (responsive product layout, or a
   centered phone-frame demo presentation). Dev-only affordances (state simulator, demo currency
   picker) render exclusively in demo-data builds — integrated builds never show them.
2. **The integration contract** — [`INTEGRATION.md`](INTEGRATION.md) plus
   [`contracts/contact.v1.ts`](contracts/contact.v1.ts) and the golden fixture. Your team
   implements one `GET` endpoint; the app plugs in via env config. Includes informational guidance
   for mapping from Morning (Green Invoice).
3. **A mock endpoint** — `npm run mock:contacts` serves the contract from the golden fixture so
   your team can run the full app in remote mode before your endpoint exists.
4. **The design system source** — the app's entire look derives from
   [`theme/tokens.ts`](theme/tokens.ts) (generated from the Figma design file's variable
   collections via `scripts/sync-tokens.mjs`). Re-theming/white-labeling is a one-file change; the
   component library mirrors the Figma component set 1:1 by name.

## Running it

```
npm install
npm test              # 65 unit tests (filters, grouping, sort, search, tokens, columns, provider/contract)
npm run check         # typecheck + lint + tests
npm run web           # dev server, demo data
npm run mock:contacts # + npm run web:remote  → full remote-mode chain locally
npx expo export --platform web   # static build → dist/ (embed/host anywhere)
```

Native builds follow standard Expo tooling (`npx expo run:ios` / `run:android` or EAS).

## Scope of v1 — read before planning

- **Read-only.** The app displays contacts; it does not create or mutate anything.
- **No built-in auth.** The endpoint sits behind *your* session mechanism (see INTEGRATION.md).
- **Fields Morning cannot source** (`stage`, `channel`, `marketingConsent`, `nextFollowUpAt`)
  arrive as `null` and render as em-dashes until v2. The product-history fields
  (`lastProductPurchased`, `lastProductInquired`, `lastCommunicationNote`) **are** sourceable from
  Morning documents — see INTEGRATION.md for the mapping.
- **Follow-on phases available:** v2 — CRM-owned overlay store (pipeline stage, notes, follow-ups
  keyed to your client ids); v3 — invoice creation from a contact via Morning's API.
- **Known gaps stated plainly:** no usability testing has been performed on the interaction
  patterns; native builds compile but have not been device-tested; the web build is the verified
  target (it is deployed publicly as a demo with seed data).

## Accessibility

WCAG AA contrast is enforced at the token level and measured on the shipped web build — default
screens and open sheet states, light and dark: 0 failures. Keyboard support on web: modal sheets
trap Tab, close on Escape, and restore focus to the opening control; the search field carries a
visible focus indicator. Result-count changes from search/filtering are announced to screen
readers (polite live region; VoiceOver announcements on iOS). Roles, labels and states throughout
(sort buttons announce direction, filter chips are stateful checkboxes); 48dp touch targets;
color never carries meaning alone. Known remaining gap, stated plainly: no usability testing has
been performed with assistive-technology users.

## Support & contact

Miriam Teller — miriamrteller@gmail.com — https://miriamrteller.com
Live public demo (seed data): https://miriamrteller.com/crm
