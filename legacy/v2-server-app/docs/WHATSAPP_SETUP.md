# WhatsApp sign-in setup (reverse OTP)

**How it works.** The app shows a one-time code (for example `NN-7K2Q9F`) and a button that opens WhatsApp with
"Login NN-7K2Q9F" already typed. The user presses Send. WhatsApp delivers the message to *your* business number and
tells your server which phone sent it. WhatsApp has already proved who that phone is, so no SMS or password is needed.
The server matches the code to the waiting app and hands that app a sign-in token.

Code is single-use, expires after 10 minutes, and is tied to a secret that only the waiting app knows.

## One-time setup (verify each step against Meta's current documentation, it changes)
1. Create a Meta developer app, add the **WhatsApp** product, and attach a business number
   (a number not already used in the normal WhatsApp app, or use Meta's coexistence option).
2. Copy the **App Secret** into `WA_APP_SECRET`. The server rejects any webhook whose signature does not match.
3. Choose any string as `WA_VERIFY_TOKEN` and enter the same string in Meta's webhook settings.
4. In the webhook settings set the callback URL to `https://<your-server>/webhooks/whatsapp`, then subscribe to the **messages** field.
5. Set `WA_BUSINESS_NUMBER` to the business number in digits only (for example `919999999999`). The sign-in button links to `wa.me/<this number>`.
6. Optional: `SEND_AUTH_ACK=true` with `WA_PHONE_NUMBER_ID` and `WA_TOKEN` makes the server reply "you are signed in". Leave it `false` to avoid any outgoing message cost.
7. Put the server address in `config.js` as `apiBase`, and your GitHub Pages address in the server's `ALLOWED_ORIGIN`.

## Checks before going live
- `GET /health` returns `{"ok":true}`.
- Open the app, press Sign in, send the code from a phone, and the app shows the number within a few seconds.
- Send the same code again from another phone: nothing happens (single use).
- Meta's "test" webhook delivery with a bad signature returns 401.

## Costs and limits (not verified here, check Meta's pricing page)
Sign-in messages are started by the user, so they are normally the cheap kind of conversation. Pricing and free allowances change; read Meta's current page before launch.
