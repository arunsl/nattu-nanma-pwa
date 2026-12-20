# legacy

The server-backed version (v2) of the NaattuNanma app, kept for reference. It is not deployed.

It adds what a static site cannot: WhatsApp one-time-code sign-in that actually proves a phone number,
one shared stock count, and an order record that syncs between devices. In exchange it needs a small
Node 22 server, a disk, and someone to look after it.

To run it: `cd legacy/v2-server-app && npm install && npm test`, then see `HANDOFF.md` and `docs/`.
