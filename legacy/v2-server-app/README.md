# NaattuNanma Preorder & Market PWA (GitHub Pages)

A static, installable Progressive Web App for **Kakkanad NaattuNanma Sunday Organic Farmers' Market**, styled after Kerala's farming heritage.

## What's Included

- **Organizer Studio**:
  - Upload your exported `WhatsApp Chat with ... .txt` file (or paste a single market message).
  - Automatically isolates all weekly market announcements (defaulting to the latest upcoming market day) and cross-references earlier weeks to suggest missing farmer phones and known prices.
  - Highlights **Data Gaps** (missing prices, quantities, phones) and **Auto-Corrections** (historical fills, unit normalizations, quantity-vs-price fixes) for final inspection and **Approve & Publish**.
- **Customer Market**:
  - Browse approved products by category, farmer, or search (Malayalam, English, Manglish).
  - Add pre-orderable items to a basket grouped per farmer, then tap **Send on WhatsApp** (`wa.me`) or **Copy Order Text**.
  - Respects `No pre-booking` / `Out of Stock` statuses upfront.
- **Farmer Desk**:
  - View incoming pre-orders, acknowledge them, and toggle item availability (`In Stock` / `Low Stock` / `Out of Stock`) with one-tap customer WhatsApp notification.

## Deploy to GitHub Pages

1. Upload the entire contents of `naattunanma-pwa/` (`index.html`, `styles.css`, `app.js`, `manifest.webmanifest`, `sw.js`, `icon.svg`, `README.md`, and the `assets/` folder) to the root of your GitHub repository.
2. Open **Settings → Pages** → **Deploy from a branch** → select `main` and `/(root)` → **Save**.
3. Open `https://<your-username>.github.io/<repo-name>/` on mobile Chrome and tap **Install App**.

## Multi-Device Sync (Optional)

GitHub Pages is static, so by default approved catalogues are shared via the **Copy Customer Link** (`#c=...`) or JSON backup, and orders are sent via WhatsApp. If you want live cross-device sync between Customer Market and Farmer Desk, paste a free **Firebase Realtime Database** JSON URL or **Google Apps Script** Web App URL in **Organizer Studio → Optional Multi-Device Live Sync**.

## Version 2: sign-in, roles, shared stock (branch `feature/server-auth-orders`)

The app now has a small server (`server/`) and a local SQLite database in the browser (`localdb.js`, `vendor/`).
Read **HANDOFF.md** first: it lists what is finished, what is still pending, and how to continue.
Other docs: `docs/ARCHITECTURE.md` (rules, roles, order and stock life cycle), `docs/WHATSAPP_SETUP.md`, `server/README.md`.
Tests: `npm install && npm test` (62 app tests with a simulated phone browser, 53 server tests), and
`npm run test:e2e` for 7 real-browser tests (needs Chromium/Chrome). See `docs/TESTING.md`.
