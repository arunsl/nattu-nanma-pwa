# Testing NaattuNanma

Three layers, each with its own job. Run them with Node 22.5 or newer (the server uses the built-in `node:sqlite`).

```
npm install          # jsdom, fake-indexeddb, sql.js, puppeteer-core
npm run test:server  # 53 tests — the API, stock and orders, in memory, WhatsApp stubbed
npm run test:client  # 62 tests — the app in a simulated phone browser (jsdom)
npm run test:e2e     # 7 tests  — the app in a real Chromium/Chrome, one browser context per person
npm run test:all     # all three
```

## What each layer is for

| Layer | Tool | Catches | Cannot catch |
|---|---|---|---|
| `server/test` | `node:test`, `node:sqlite` in memory | Stock maths, order state machine, permissions, idempotency, webhook signatures | Anything in the browser |
| `tests/` | jsdom + fake-indexeddb + sql.js | Screen logic, local database, role rules, most flows, at a speed that suits a laptop | Layout, service worker, real IndexedDB, real touch |
| `e2e/` | puppeteer-core + the Chromium already on the machine | The real thing end to end: service worker, offline, IndexedDB, WASM, real clicks | Anything needing Meta's WhatsApp service or a push service |

The jsdom layer is the memory-hungry one: every simulated phone loads about 700 KB of WebAssembly, so a
small machine (1.6 GB) can run out of memory part-way through the whole file. When that happens, run the
browser layer instead — it covers the same user-visible paths with far less memory per person.

## The browser layer

`e2e/harness.js` starts the real server in-process, copies the app to a temp folder with a `config.js`
pointed at that server, serves it over HTTP on localhost, and opens one isolated browser context per
person. Sign-in goes through the real webhook (`server/test/helpers.js` is reused), so the code that
Meta's webhook would call is the same code being tested.

Needs a Chromium or Chrome. It looks in the usual places; if yours is elsewhere:

```
PUPPETEER_EXECUTABLE_PATH="/path/to/chrome" npm run test:e2e
```

Nothing is downloaded: `puppeteer-core` drives a browser that is already installed (this is deliberate —
`puppeteer` would download its own copy of Chromium, which the project does not need).

Writing a new browser test: use `market()` from `e2e/harness.js`, `t.after(m.close)`, and then
`m.publish()` for an organizer who has published the demo market, and `m.person({ hash, phone, role })`
for anyone else. `person()` waits for `window.NN_READY`, so the app is always fully started before a test
touches it.

## Rules that keep these tests honest

- A browser test that passes only because a 4xx was swallowed is a lie: the harness records 5xx and missing
  files as failures, and API refusals are asserted where they matter.
- `window.confirm` blocks a real browser, so the harness answers dialogs automatically (`onDialog: 'dismiss'`
  when a test needs the "No" branch).
- Offline is real: `page.setOfflineMode(true)` drops the network, which is how the queued-order tests work.
