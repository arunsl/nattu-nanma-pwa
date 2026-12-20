/** Outbound WhatsApp Cloud API sender (only used for the optional login acknowledgement). */
function createWhatsApp(cfg, fetchImpl = fetch) {
  return {
    async sendText(to, body) {
      if (!cfg.waToken || !cfg.waPhoneNumberId) return { skipped: true };
      const r = await fetchImpl(`https://graph.facebook.com/v21.0/${cfg.waPhoneNumberId}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${cfg.waToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body } })
      });
      if (!r.ok) throw new Error('whatsapp_send_failed_' + r.status);
      return r.json();
    }
  };
}
module.exports = { createWhatsApp };
