# Architecture and rules

## Where data lives (server only where it is needed)
| Data | Where | Why |
|---|---|---|
| Phone numbers, roles, sessions | Server | Identity must be shared and trusted |
| Stock per item for a market day | Server | Several people reserve from the same stock |
| Orders and their history | Server, with a copy on each device | Customer and farmer both act on the same order |
| Catalogue, prices, farmer list, organizer drafts | Device (local SQLite), shared by link | No need for a server |
| Basket, language, edits in progress | Device only | Private and temporary |

Server calls: sign-in (start, then a few polls), publish (organizer, once), stock (one call when the app opens and on Refresh, 304 if unchanged),
place order (one call for the whole basket), one call per order action (the reply carries the new stock, so nothing else is fetched),
orders list (only changes since the last cursor; an organizer's "all orders" panel asks for `scope=all&date=<market day>` on Refresh and
when the app opens, and holds the result in memory only). Nothing polls in the background; the only timer is the 5 s retry
of an order waiting to be sent.

## Offline order queue
Confirming needs the server, but a customer standing at the market with no signal is not turned away: the app writes
the order to the local database, empties the basket and shows how many are waiting. The queue is sent on the browser's
`online` event, on Refresh, when the app returns to the foreground, or with **Send now** — and once more, 5 s later, if
the line drops again straight away. Each entry keeps the `clientRef` it was created with, so a replay can never create a
second order. A refusal from the server (stock gone, market closed) removes the entry and tells the customer why.

## Ordering cutoff
A market may carry `cutoffAt` (epoch ms), set by the organizer in Organizer Studio → *Pre-orders close* and sent on publish.
After it passes the server refuses new orders and late customer changes (`ordering_closed`); farmers can still accept, collect or reject.
The app shows the closing time in the catalogue banner, disables Confirm, and refuses to send the basket.

## Roles
Everyone who signs in is enrolled automatically as a **customer**. Only an **organizer** or **admin** can grant or remove
**farmer**, **organizer** and **admin** (screen: Organizer Studio, People & Roles). Phones in `ADMIN_PHONES` / `ORGANIZER_PHONES`
are always admin / organizer and cannot be removed in the app. The last admin cannot be removed. Roles are read from the database on
every request, so a grant or removal applies immediately without signing in again.
Publishing a market enrols the farmers listed in it (that is an organizer action).

| Action | Customer | Farmer | Organizer | Admin |
|---|---|---|---|---|
| Browse, order, edit or cancel own order | yes | yes | yes | yes |
| Accept, reject, change quantities, collect (own orders) | no | yes | yes (any) | yes (any) |
| Set own stock | no | yes | yes (any) | yes (any) |
| List every order in the market day (`GET /orders?scope=all`) | no | no | yes | yes |
| Publish a market (and its ordering cutoff) | no | no | yes | yes |
| Grant or remove farmer / organizer / admin | no | no | yes | yes |

## Order life cycle and stock
Confirm = stock is reserved at once (all-or-nothing across farmers, safe against two people ordering the last unit).

| From | Action (who) | To | Stock |
|---|---|---|---|
| (new) | confirm (customer) | Placed | reserve |
| Placed | accept (farmer) | Accepted | none |
| Placed / Accepted | edit quantities (customer) | Placed | reserve or release the difference |
| Placed / Accepted / Modified | change quantities (farmer, only lower) | Modified | release the difference |
| Modified | approve (customer) | Accepted | none |
| Placed / Accepted / Modified | reject (farmer) | Rejected | release all |
| Placed / Accepted / Modified | cancel (customer) | Cancelled | release all |
| Accepted | collect (farmer) | Collected | stays sold |

Every action is checked against the order's current version, so a screen showing old data is corrected instead of acting on it.
An item with no quantity in the list is "not tracked": it can be ordered without limit.
