# NaattuNanma v2: hand-off (state at 13 Dec 2026)

Branch: `feature/server-auth-orders` (based on `main` of arunsl/nattu-nanma-pwa). Nothing has been pushed or deployed.
Everything below was built and tested in a sandbox with a **simulated phone browser (jsdom)** and a **stubbed WhatsApp**.
It has **not** been run on a real phone, a real browser, or against Meta's real WhatsApp service.

## How to run it
```
npm install                 # in the repo root (test tools only; the app itself has no build step)
npm test                    # 62 app tests (jsdom) + 53 server tests
npm run test:e2e            # 7 real-browser tests (needs Chromium/Chrome; see docs/TESTING.md)
cd server && cp .env.example .env   # fill in, then: npm start    (Node 22.5+)
```
Then edit `config.js` (`apiBase` = your server address) and publish the repo to GitHub Pages as before.

The footer of the page shows the build stamp (`v2.2 · 13 Dec 2026`), and `sw.js` uses cache `naattunanma-pwa-v7`, so an installed copy
picks up this version instead of serving the old one. `docs/TESTING.md` explains the three test layers and what each needs.

## Your requests and where each stands
| # | Request | Status |
|---|---|---|
| 1 | WhatsApp reverse-OTP sign-in by phone number | **Built and tested with a stub.** Real Meta setup not done (Stage 2) |
| 2 | Server database + local SQLite, server used as little as possible | **Done** (Stages 1, 5). Call budget in `docs/ARCHITECTURE.md` |
| 3 | Stock drops when the customer confirms; restored if rejected, cancelled or changed | **Done and tested** (Stage 4) |
| 4 | Test every flow with backend stubs | **Done in jsdom** (Stage 7). Real-browser and live-WhatsApp tests pending |
| 5 | New users enrolled automatically; only organizer/admin assign farmer, organizer, admin | **Done and tested** (Stage 3) |

## Stages
### Stage 1: Server foundation: DONE
- Zero-dependency Node 22 server using built-in SQLite (`server/src`): config, schema with migrations, router, errors, CORS, body limits.
- Tables: users, auth sessions, markets, market farmers, stock, orders, order items, order events (audit trail), user roles.
- Pending: Docker or host config (not written), automatic backups, log shipping.

### Stage 2: WhatsApp reverse OTP: CODE DONE, GO-LIVE PENDING
- Done: code generation (no look-alike characters), 10-minute single-use codes, poll secret so only the waiting app gets the token, webhook signature check, verification handshake, per-IP rate limit, signed 30-day tokens, optional "you are signed in" reply.
- Pending (you): create the Meta app and business number, set the env variables, point the webhook at `/webhooks/whatsapp` (steps in `docs/WHATSAPP_SETUP.md`), then test with a real phone.
- Pending: confirm Meta's current pricing and the rules for the business number; decide whether to turn on `SEND_AUTH_ACK`.

### Stage 3: Roles and enrolment: DONE
- First sign-in creates the user as a customer automatically. Farmer, organizer and admin exist only when an organizer or admin grants them (screen: Organizer Studio > People & Roles), or the phone is in `ADMIN_PHONES` / `ORGANIZER_PHONES`.
- Rules enforced on the server: customers and farmers cannot grant or list; configured people cannot be removed; last admin cannot be removed; changes apply immediately; publishing a market enrols its farmers.
- Decision for you: as asked, organizers can also grant **admin**. If you prefer admin-only for admin, it is a one-line change in `server/src/roles.js` (`grant`) plus a test.

### Stage 4: Stock and orders: DONE
- Confirm reserves stock for the whole basket at once, safe when two people order the last unit, retry-safe (no duplicate orders after a lost connection).
- Accept, reject, farmer change (lower only), customer edit, customer approve, cancel, collect. Rules table in `docs/ARCHITECTURE.md`.
- A random-sequence test checks after every step that reserved stock equals the quantities held by live orders.
- Items without a quantity in the list are "not tracked" (orderable without limit).
- Optional cutoff time per market is supported by the server (`market.cutoffAt`) but there is **no screen to set it yet**.

### Stage 5: Local SQLite on the device: DONE
- `localdb.js` + `vendor/sql-wasm.*` (sql.js) saved to IndexedDB. Holds the organizer's working state, the sign-in, cached stock and the user's orders. Old `localStorage` data is moved over once. If the database cannot start the app falls back to `localStorage`.
- Pending: real-device check of the first-load size (about 700 KB for the database engine, then cached by the service worker).

### Stage 6: App screens: DONE (tested in jsdom)
- Sign in with WhatsApp, quantity left on each product, 50 g / 50 ml steps, Confirm and reserve, My Pre-Orders (edit, cancel, approve changes), Farmer Desk (accept, reject, change, collect, set stock, out of stock), People & Roles, Refresh button, offline and error messages.
- Removed: the optional Firebase / Apps Script sync (replaced by the server) and the old "Save to Farmer Desk" local-only orders.
- Pending: new messages are English only (other languages fall back to English). Translating them needs a reviewer who reads each language.

### Stage 7: Tests: DONE for what can be simulated
- Server 50: sign-in (replay, expiry, forged signature, rate limit, tampered token), orders (oversell, parallel requests, every transition, permissions, cutoff, idempotency), roles (13 cases), fuzz invariant.
- App 59: local database (8), server client (8), full flows with several simulated phones (34), organizer and storage regression (9).
- Pending: real-browser tests (Playwright on Chrome and Safari), the service worker and install flow, a test against Meta's sandbox, a load test.

### Stage 8: Deployment: NOT STARTED
- Choose where the server runs (any small host that runs Node 22 and keeps a disk: a VPS, Fly.io, Railway, etc.), set the env variables, HTTPS is required for the webhook.
- Push the branch, set `config.js`, publish GitHub Pages, install on a test phone.

## Pending product items (suggested order)
1. Real WhatsApp go-live and a pilot with 3 farmers and 5 customers.
2. ~~Organizer view of all orders~~ **DONE 13 Dec 2026** (see Stage 9).
3. Tell farmers when an order arrives (today they see it on Refresh or via the customer's optional WhatsApp message). Options: server-sent WhatsApp template (costs per message), or web push.
4. ~~Screen for the ordering cutoff and for the market day~~ **DONE 13 Dec 2026** (see Stage 10).
5. Privacy: farmers see the customer's phone number (needed to contact them). Add a short privacy notice and an account-deletion option (India's DPDP Act).
6. Translations of the new messages; accessibility pass on the new screens.
7. ~~Offline order queue~~ **DONE 13 Dec 2026** (see Stage 12).
8. Docker file and a backup job; error monitoring.

## Stage 9: organizer sees every order: DONE (13 Dec 2026)
- Server: `GET /orders?scope=all` returns every order, optionally narrowed with `&date=<market day>`. The default is still the caller's own
  orders (`scope` is ignored for anyone who is not an organizer or admin), so a customer cannot widen their list.
- App: Organizer Studio card **4. All Pre-Orders for This Market** — counts by status, estimated value, status filters, the same
  accept / change / reject / collect buttons the farmer has (use them only when the farmer has asked), and a **packing list by farmer**.
- The organizer's own device still stores only their own orders; the full list lives in memory (`NN.allOrders`) and is fetched again on
  Refresh, never merged into the customer's local copy.
- Tests: 3 server, 4 app.

## Stage 10: market day and ordering cutoff: DONE (13 Dec 2026)
- Organizer Studio shows the **app market day** (the key the server uses, derived from the `dd-mm-yyyy` date) and warns when the date
  cannot be read; `dd/mm/yyyy` is accepted too.
- New optional field **Pre-orders close**: sent to the server as `market.cutoffAt` on publish. The server already refused orders after it;
  the app now shows the closing time to customers in the catalogue banner, disables Confirm once it has passed, and refuses to send the
  order. Changing any market setting after approval shows "press Approve & Publish again".
- Tests: 3 app (open cutoff, passed cutoff, market day key).
- Not done: the cutoff is still not shown in the Farmer Desk, and an organizer cannot clear a cutoff without re-publishing.

## Stage 11: real-browser test harness: DONE (13 Dec 2026)
- `e2e/harness.js` + `e2e/*.e2e.js`, run with `npm run test:e2e`. One in-process server, one static copy of the app
  pointed at it, one isolated Chromium context per person. `puppeteer-core` (dev dependency) drives the Chromium
  already on the machine; it never downloads a browser.
- 7 tests: publish → pre-order → accept; organizer resolves someone else's order; a passed cutoff; the app opening
  with no network (service worker); and three for the offline queue.
- Why: the jsdom suite needs ~700 KB of WebAssembly per simulated phone and runs out of memory on a 1.6 GB machine
  part-way through `tests/flows.test.js`. This layer covers the same user-visible paths with far less memory.
- Needs Node 22.5+ and a Chromium/Chrome (`PUPPETEER_EXECUTABLE_PATH` if it is not in a usual place).

## Stage 12: offline order queue: DONE (13 Dec 2026)
- Confirming with no connection no longer fails: the order is written to the local database (flushed to IndexedDB at
  once, so it survives the app being closed), the basket is emptied, and a notice says how many are waiting.
- It is sent by itself on the browser's `online` event, when the app comes back to the foreground, on Refresh, or
  with the **Send now** button. One quiet retry 5 s later covers a line that drops again straight after reconnecting.
- Each queued order keeps its `clientRef`, so a retry can never create a duplicate (the server returns the order it
  already has). If the server refuses it (stock gone, market closed) the order is dropped and the reason is shown
  instead of retrying forever.
- Changed behaviour: a network failure used to keep the basket for a manual retry. It now captures the order.
  `tests/flows.test.js` was updated to the new contract (same invariant: exactly one order in the database).
- Tests: 3 browser tests, 1 updated jsdom test.

## Known limits and choices to confirm
- Quantity in the basket counts in the item's own unit (kg, bunch, nos; grams and ml move in steps of 50). Confirm this suits your farmers.
- Stock comes from the quantity the farmer posted. The farmer can correct it in the Farmer Desk.
- Browsers can erase site data after long non-use (notably Safari for pages not installed to the home screen). The app then asks to sign in again and downloads the orders again from the server, so nothing is lost.
- The sign-in rate limit is held in memory: run one server instance.
- The offline queue sets one 5 s retry timer while an order is waiting to send. That is the only timer in the app;
  everything else still waits for the user or a visibility change.
- Tokens last 30 days and are stored on the device; "Sign out" removes them and the local order copy.

## File map
`index.html`, `app.js`, `styles.css`, `i18n.js`, `sw.js`, `manifest.webmanifest`: the app. New: `config.js`, `phone.js` (shared), `localdb.js`, `api.js`, `vendor/`.
`server/src`: `app.js` (routes), `auth.js`, `roles.js`, `orders.js` (stock and orders), `db.js`, `config.js`, `whatsapp.js`, `index.js`.
`server/test`, `tests/`: all tests (`tests/harness.js` builds the simulated phones).
`e2e/`: the real-browser tests and their harness (`e2e/harness.js`); see `docs/TESTING.md`.
`docs/`: `ARCHITECTURE.md`, `WHATSAPP_SETUP.md`.

## To continue in a new chat
Upload this archive and say: "Continue from HANDOFF.md, starting at Stage 8 / pending item N." Mention anything you changed since.
