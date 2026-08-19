# CRM Integration Guide

*For the integration team. Author: Miriam Teller — miriamrteller@gmail.com — https://miriamrteller.com*

The CRM app is fully self-contained and talks to **exactly one endpoint** that you implement and
host. Implement the contract below and the app is integrated — no other coupling exists.

## The contract (v1)

Source of truth: [`contracts/contact.v1.ts`](contracts/contact.v1.ts) (zod schema) and the golden
fixture [`contracts/fixtures/contacts.v1.json`](contracts/fixtures/contacts.v1.json).

**Endpoint:** `GET <your-url>` returning `application/json`:

```json
{
  "contractVersion": 1,
  "currency": "ILS",
  "contacts": [ { ...ContactV1 }, ... ]
}
```

`currency` (optional, ISO 4217, default `"USD"`) declares the currency of **every** `dealValue`
in the response — one currency per data source, and the app formats amounts with `Intl`
(₪12K / $12K / €12K) accordingly. Per-contact currencies are a contract-v2 feature: they also
require a server-normalized amount, because sorting mixed currencies by face value is meaningless.

**ContactV1 fields** (all present on every contact; nullable means "send `null` when unsourceable"):

| Field | Type | Notes |
|---|---|---|
| `id` | string | stable unique id |
| `name` | string | required, non-empty |
| `company` | string \| null | |
| `title` | string \| null | |
| `email` | string \| null | |
| `phone` | string \| null | |
| `stage` | `"New" \| "Contacted" \| "Qualified" \| "Proposal" \| "Won" \| "Lost"` | pipeline stage |
| `channel` | `"Email" \| "Website" \| "WhatsApp" \| "LinkedIn" \| "Instagram"` | acquisition channel |
| `dealValue` | number \| null | in the envelope's `currency` |
| `lastContactedAt` | ISO 8601 string \| null | |
| `nextFollowUpAt` | ISO 8601 string \| null | |
| `previousClient` | boolean | |
| `marketingConsent` | boolean | |
| `owner` | string | account owner display name |
| `note` | string \| null | pinned one-line note shown in the row |
| `lastCommunicationNote` | string \| null | what the most recent touchpoint said (distinct from `note`) |
| `lastProductPurchased` | string \| null | display name of the most recent purchased product/service |
| `lastProductInquired` | string \| null | display name of the most recent product/service asked about |
| `kind` | `"lead" \| "client"` *(optional)* | additive v1 field: pipeline lead vs established client; omit if the backend doesn't distinguish |

What the app does with this data: groups by last contacted, next follow-up (overdue/today/this
week/later/none), stage, channel, company, and product purchased; filters on stage, channel,
previous-client, consent, and both product fields (chips derived from your values — no catalog
registration); free-text search over name/company/email/phone/notes; per-column sorting with
nulls last. All client-side in v1; server-side delegation via query parameters is the contract-v2
path.

Rules the app enforces:

- The app **validates every response** against the schema. A mismatch (including a different
  `contractVersion`) renders the error state, never partial data.
- `null` renders as an em-dash by design. **Never** substitute `""`, `"N/A"`, or invented values.
- **Versioning:** breaking changes bump `contractVersion`; the app and endpoint move in lockstep.
  Adding new *optional* fields is non-breaking.

## App configuration

Build-time env vars (Expo inlines `EXPO_PUBLIC_*` into the bundle):

```
EXPO_PUBLIC_DATA_PROVIDER=remote
EXPO_PUBLIC_CONTACTS_URL=https://your-host/contacts
EXPO_PUBLIC_CONTACTS_TOKEN=...   # optional; sent as Authorization: Bearer <token>
```

Unset → the app runs on bundled demo data (useful for QA of the UI itself).

**Auth reality check:** anything in `EXPO_PUBLIC_*` ships inside the JS bundle, so the bearer token
is suitable for development only. In production, put the endpoint behind **your** session mechanism
(cookie/SSO in front of the URL, or a short-lived token your shell app injects at runtime).

**CORS (web builds):** allow the exact origin you serve the app from — not `*`.

Errors the app distinguishes: network (non-2xx / unreachable), auth (401/403 → same error screen;
Retry re-fetches), contract mismatch (invalid payload). All lead to the built-in error state with a
working Retry.

## Local development against the mock

```
npm run mock:contacts        # serves the golden fixture at http://localhost:8090/contacts
npm run web:remote           # the app in remote mode pointed at the mock
```

`MOCK_FAIL=1` makes the mock return 500s (exercises the error state); `MOCK_BEARER=x` requires the
bearer header.

## Informational: mapping from Morning (Green Invoice)

*Guidance only — the adapter service is implemented and operated by your team. Facts below are from
the public Morning API reference; verify against your account.*

- **Never call Morning from the app.** Morning auth is `POST /account/token` with `{id, secret}` →
  JWT (~30 min); those credentials must live server-side in your adapter. Rate limit ≈3 req/s.
- Base URLs: production `https://api.greeninvoice.co.il/api/v1/`; sandbox
  `https://sandbox.d.greeninvoice.co.il/api/v1/` (separate tenancy — production keys 401 there).
- Sourceable via `POST /clients/search`: `name`, company details, `emails` (array — take the first),
  `phone`. Via `POST /documents/search` per client: open/total amounts → `dealValue`, most recent
  document date → `lastContactedAt` (document statuses: 0 Open, 1 Closed; types: 305 Tax Invoice,
  320 Tax Invoice+Receipt, 400 Receipt…).
- **Product fields are sourceable from documents**: `lastProductPurchased` from the first `income`
  line item of the most recent paid/closed invoice-type document (305/320/400);
  `lastProductInquired` from the most recent **Price Quote** (document type 10) line item — a quote
  is Morning's native representation of an inquiry. `lastCommunicationNote` can map from the most
  recent document's `remarks` if your team uses them, else `null`.
- **Not sourceable from Morning** (no equivalent concept): `stage`, `channel`, `marketingConsent`,
  `nextFollowUpAt` → send `null` (booleans: `previousClient` can be derived from document history;
  `marketingConsent` should be `false` unless you track consent elsewhere). v2 of this product adds
  a CRM-owned store for these fields keyed by your client ids; v3 adds invoice write-back through
  Morning's API. Both are available as follow-on phases.
