function loadConfig(env = process.env) {
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 16) throw new Error('JWT_SECRET (>=16 chars) is required');
  return {
    port: Number(env.PORT) || 8787,
    dbPath: env.DB_PATH || './naattunanma.db',
    jwtSecret: env.JWT_SECRET,
    waAppSecret: env.WA_APP_SECRET || '',
    waVerifyToken: env.WA_VERIFY_TOKEN || '',
    waBusinessNumber: env.WA_BUSINESS_NUMBER || '',
    waPhoneNumberId: env.WA_PHONE_NUMBER_ID || '',
    waToken: env.WA_TOKEN || '',
    sendAuthAck: env.SEND_AUTH_ACK === 'true',
    adminPhones: (env.ADMIN_PHONES || '').split(',').map(s => s.trim()).filter(Boolean),
    organizerPhones: (env.ORGANIZER_PHONES || '').split(',').map(s => s.trim()).filter(Boolean),
    allowedOrigin: env.ALLOWED_ORIGIN || '*'
  };
}
module.exports = { loadConfig };
