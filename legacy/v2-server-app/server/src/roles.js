const { tx } = require('./db');
const { ApiError } = require('./errors');
const NNPhone = require('../../phone.js');

const GRANTABLE = ['farmer', 'organizer', 'admin'];

/**
 * Roles. Everyone who signs in is enrolled automatically as a customer (a row in `users`); that needs no grant.
 * farmer / organizer / admin exist only because an organizer or admin granted them (or because the phone is listed
 * in the ADMIN_PHONES / ORGANIZER_PHONES environment settings, which bootstrap the first people and cannot be revoked).
 */
function createRoles({ db, cfg, now }) {
  const boot = {
    admin: new Set((cfg.adminPhones || []).map(NNPhone.norm)),
    organizer: new Set((cfg.organizerPhones || []).map(NNPhone.norm))
  };
  const rolesOf = phone => {
    const out = new Set(['customer']);
    for (const r of db.prepare('SELECT role FROM user_roles WHERE phone=?').all(phone)) out.add(r.role);
    if (boot.admin.has(phone)) out.add('admin');
    if (boot.organizer.has(phone)) out.add('organizer');
    return [...out];
  };
  const has = (phone, ...roles) => rolesOf(phone).some(r => roles.includes(r));
  const isStaff = phone => has(phone, 'organizer', 'admin'); // may manage people and markets

  function requireStaff(actor) { if (!isStaff(actor)) throw new ApiError(403, 'organizer_or_admin_only'); }

  function grant(actor, { phone, role, name }) {
    requireStaff(actor);
    const p = NNPhone.norm(phone);
    if (!/^\d{10,15}$/.test(p)) throw new ApiError(400, 'bad_phone');
    if (!GRANTABLE.includes(role)) throw new ApiError(400, 'bad_role');
    return tx(db, () => {
      const t = now();
      db.prepare('INSERT INTO users(phone,name,created_at) VALUES(?,?,?) ON CONFLICT(phone) DO UPDATE SET name=COALESCE(NULLIF(excluded.name,\'\'),users.name)')
        .run(p, name ? String(name).slice(0, 80) : null, t);
      db.prepare('INSERT OR IGNORE INTO user_roles(phone,role,granted_by,granted_at) VALUES(?,?,?,?)').run(p, role, actor, t);
      return userView(p);
    });
  }
  function revoke(actor, { phone, role }) {
    requireStaff(actor);
    const p = NNPhone.norm(phone);
    if (!GRANTABLE.includes(role)) throw new ApiError(400, 'bad_role');
    if (boot[role] && boot[role].has(p)) throw new ApiError(409, 'configured_role_cannot_be_revoked');
    return tx(db, () => {
      if (role === 'admin' && has(p, 'admin')) {
        const others = db.prepare("SELECT COUNT(*) n FROM user_roles WHERE role='admin' AND phone<>?").get(p).n + [...boot.admin].filter(x => x !== p).length;
        if (others === 0) throw new ApiError(409, 'cannot_remove_last_admin');
      }
      db.prepare('DELETE FROM user_roles WHERE phone=? AND role=?').run(p, role);
      return userView(p);
    });
  }
  function userView(phone) {
    const u = db.prepare('SELECT phone,name,created_at,last_login FROM users WHERE phone=?').get(phone);
    return { phone, name: (u && u.name) || '', createdAt: u ? u.created_at : null, lastLogin: u ? u.last_login : null, roles: rolesOf(phone) };
  }
  function listUsers(actor) {
    requireStaff(actor);
    const phones = new Set(db.prepare('SELECT phone FROM users').all().map(r => r.phone));
    for (const r of db.prepare('SELECT DISTINCT phone FROM user_roles').all()) phones.add(r.phone);
    boot.admin.forEach(p => phones.add(p)); boot.organizer.forEach(p => phones.add(p));
    return { users: [...phones].map(userView).sort((a, b) => (b.roles.length - a.roles.length) || a.phone.localeCompare(b.phone)) };
  }
  /** Grant the farmer role to phones named in a market the organizer publishes (an organizer action). */
  function grantFarmerInTx(actor, phone) {
    db.prepare('INSERT OR IGNORE INTO users(phone,created_at) VALUES(?,?)').run(phone, now());
    db.prepare("INSERT OR IGNORE INTO user_roles(phone,role,granted_by,granted_at) VALUES(?,'farmer',?,?)").run(phone, actor, now());
  }
  return { rolesOf, has, isStaff, grant, revoke, listUsers, grantFarmerInTx, userView };
}
module.exports = { createRoles, GRANTABLE };
