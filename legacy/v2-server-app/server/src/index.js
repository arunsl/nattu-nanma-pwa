const { loadConfig } = require('./config');
const { createApp } = require('./app');
const { createWhatsApp } = require('./whatsapp');
const cfg = loadConfig();
for (const [k, why] of [['waBusinessNumber', 'sign-in links will have no WhatsApp number'], ['waAppSecret', 'every WhatsApp webhook will be rejected'], ['adminPhones', 'nobody can grant roles until an admin or organizer phone is set']]) {
  if (!cfg[k] || (Array.isArray(cfg[k]) && !cfg[k].length)) console.warn(`WARNING: ${k} is not set: ${why}.`);
}
const app = createApp(cfg, { wa: createWhatsApp(cfg) });
setInterval(() => app.auth.purgeExpired(), 3600 * 1000).unref();
app.server.listen(cfg.port, () => console.log(`NaattuNanma server on :${cfg.port}`));
