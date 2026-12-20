# NaattuNanma — Kakkanad Sunday market (PWA, no server)

The weekly farmers' list and pre-orders for the Kakkanad Sunday organic market, as a single web app that
runs entirely on the phone. **No server, no database to host, no account, no monthly cost.** It is published
as a static site on GitHub Pages and installs to the home screen like an app.

```
index.html   the shell
app.js       screens, roles, basket, orders
parse.js     turns the WhatsApp list into a catalogue
db.js        local SQLite (sql.js) saved in the browser
phone.js     phone number normalisation
styles.css   Kerala theme (deep green, kasavu gold, cream)
sw.js        offline cache — bump CACHE on every release
vendor/      sql.js engine (WebAssembly)
legacy/      the earlier server-backed version, kept for reference
```

## How it works without a server

| Thing | Where it lives |
|---|---|
| The market list | On each phone, after it is opened from the organizer's link |
| Roles (who is a farmer / organizer) | On each phone, learned from the access link the organizer sends |
| Orders | On the customer's phone, then sent to the farmer on WhatsApp |
| Order status | On the farmer's phone, then sent back to the customer on WhatsApp |

Nothing syncs by itself. The list reaches people through a link; an order reaches the farmer as a WhatsApp
message that also carries a one-tap link, so the farmer's phone records it and can answer with Accept,
Reject or Collected.

## Who sees what

The WhatsApp number decides it:

- **Organizer** — every screen: the market, all orders, the farmer desk, and the organizer tools.
- **Farmer** — the market, their own orders, and their desk (their items, their pre-orders).
- **Customer** — the market and their own pre-orders. Anyone who signs in with an unknown number becomes a customer.

A farmer or organizer number can also carry an **access code**. If one is set, the code is asked for at
sign-in. Without a server the number cannot be *proven*, only claimed — the code is what stops a casual
impersonation, so set one for every farmer.

## Publish it on GitHub Pages

1. Push this branch and merge it into `main` (or open a pull request and merge it).
2. In the repository: **Settings → Pages → Build and deployment → Source: Deploy from a branch**,
   **Branch: `main`**, **Folder: `/ (root)`** → **Save**.
3. Wait a minute; the site appears at `https://<your-username>.github.io/<repo-name>/`.
4. Open that link on the organizer's phone and **Add to Home screen**.

## First run (organizer, 2 minutes)

1. Open the link → **Account** → *Make this phone the organizer* → enter your WhatsApp number and name.
2. **Organizer → Paste the weekly list** — paste the WhatsApp message that says *Farmer wise list of items* →
   **Read the list**.
3. **Copy customer link** → paste it in the WhatsApp group. Anyone who taps it sees the market immediately.
4. **People & roles** → add each farmer (name + number) → **Send link** on WhatsApp. One tap on their phone
   and it knows who they are; they sign in with their number.

## Weekly routine

- Organizer: paste the new list, copy the link, post it. That is the whole job.
- Customer: tap the link, add what they want, **Confirm pre-order**, send the prepared WhatsApp message.
- Farmer: tap the link in that message, then Accept / Reject / Collected — the app writes the reply.

## Updating the app later

Replace the files, and **change `CACHE` in `sw.js`** (for example `naattunanma-v3-1` → `naattunanma-v3-2`).
Phones only fetch a new version when that name changes. The build stamp is in `index.html` (`#buildStamp`).

## What this first version does not do

- It cannot prove a number is yours. The access code is a deterrent, not security.
- There is no shared stock: two customers can pre-order the same last item. The farmer sees both orders and
  decides.
- Order status does not travel by itself; it travels when someone sends the WhatsApp message.

If those matter later, the server-backed version in `legacy/v2-server-app/` is the next step — it needs a
small host and someone to look after it.
