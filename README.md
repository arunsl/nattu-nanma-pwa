# NaattuNanma — Kakkanad Sunday market (PWA, no server)

The weekly farmers' list and pre-orders for the Kakkanad Sunday organic market, as a single web app that
runs entirely on the phone. **No server, no database to host, no account, no monthly cost.** It is published
as a static site on GitHub Pages and installs to the home screen like an app.

```
people.json       who the organizers are (the number decides the role)
farmers.json      the market's farmer list: names, WhatsApp numbers, pre-order flag
market-data.json  the market day the app opens with
lang/             one JSON file per language: en, ml, ta, te, kn, hi
index.html        the shell
app.js            screens, roles, basket, orders
parse.js          turns the WhatsApp list into a catalogue
db.js             local SQLite (sql.js) saved in the browser
phone.js          phone number normalisation
styles.css        Kerala theme (deep green, kasavu gold, cream)
assets/           the farm photograph (hero) and the leaf texture, compressed for phones
sw.js             offline cache — bump CACHE on every release
vendor/           sql.js engine (WebAssembly)
tests/            parser tests (npm test)
legacy/           the earlier server-backed version, kept for reference
```

## Languages

English, Malayalam, Tamil, Telugu, Kannada and Hindi. Pick one in **Account → Language**; the choice is kept on the phone.

The words are **shipped with the app**, not translated on the fly: each language is one file in `lang/`,
fetched once and cached by the service worker. That means no API key, no per-word cost, and it works with no
network — which is the only way to get a good translation for free. The trade-off is that adding a word means
editing the files rather than calling a service.

Every screen is covered: tabs, buttons, the basket, statuses, categories, the disclaimers, the sign-in sheet,
the organizer tools and the error messages. **Produce names are not translated** — they stay exactly as the
farmer wrote them (often Malayalam, sometimes English), because that is what the farmer will recognise on the
list. Categories and units are translated.

To add a language: copy `lang/en.json`, translate the values (keep the keys and the `{n}`, `{unit}`, `{farmer}`
placeholders), add the file to `FILES` in `sw.js`, and add it to `LANGS` at the top of `app.js`.

## How it works without a server

| Thing | Where it lives |
|---|---|
| The market list | On each phone, from `market-data.json` or the organizer's link |
| Roles | From `people.json`, and from the access link an organizer sends each farmer |
| Orders | On the customer's phone, then sent to the farmer on WhatsApp |
| Order status | On the farmer's phone, then sent back to the customer on WhatsApp |

Nothing syncs by itself. The list reaches people through a link; an order reaches the farmer as a WhatsApp
message that also carries a one-tap link, so the farmer's phone records it and can answer with Accept,
Reject or Collected.

## Who sees what

The WhatsApp number decides it:

- **Organizer** — every screen, and every account with a role selector.
  **Hariram +91 99614 40644** and **Arun SL +91 93923 53676**, both in `people.json`.
- **Farmer** — the market, their own orders, and their desk: their items with price and quantity, editable,
  with *Send my list to the organizer* for corrections.
- **Customer** — the market and their own pre-orders. An unknown number becomes a customer.

Only an organizer can add people or change roles, and nobody can promote themselves: the role comes from
`people.json` or from an organizer in the app. A farmer or organizer number can also carry an **access code**,
asked for at sign-in — without a server the number cannot be *proven*, only claimed, so the code is what stops
a casual impersonation.

## Stock

The basket is limited to what the farmer listed: the row shows what is left and the `+` stops there.
That limit lives on the customer's phone, so two customers can still each claim the last item — which is why
every basket and order carries the note that **a booking is not a reservation until the farmer confirms**.

## Publishing

The site is built from `main` at the repository root (Settings → Pages → Deploy from a branch → `main` → `/`).
It appears at `https://<your-username>.github.io/<repo-name>/`. Open it on a phone and *Add to Home screen*.

## First run

Sign in with either organizer number — there is nothing to set up. Then, in **Organizer**:

1. **Paste the weekly list → Read the list** (or leave the shipped `market-data.json` in place).
2. **Copy customer link** and post it in the WhatsApp group.
3. **People & roles → Send link** for each farmer, so their phone learns who they are.

## Weekly routine

- Organizer: paste the new list, copy the link, post it.
- Customer: tap the link, add what they want, **Confirm pre-order**, send the prepared WhatsApp message.
- Farmer: tap the link in that message, then Accept / Reject / Collected — the app writes the reply. Changes to
  their own items go back to the organizer as a corrections link.

## Updating the app later

Replace the files, and **change `CACHE` in `sw.js`** (for example `naattunanma-v3-5` → `naattunanma-v3-6`).
Phones only fetch a new version when that name changes. The build stamp is in `index.html` (`#buildStamp`).

## What this first version does not do

- It cannot prove a number is yours. The access code is a deterrent, not security.
- There is no shared stock across phones; the farmer's confirmation is the real reservation.
- Order status travels only when someone sends the WhatsApp message.
- Prices come from the source list; where the weekly message gives no price the app says *Price at stall*.

If those matter later, the server-backed version in `legacy/v2-server-app/` is the next step — it needs a
small host and someone to look after it.
