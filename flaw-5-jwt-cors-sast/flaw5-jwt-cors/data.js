// All data is FAKE and for the lab only.
const crypto = require('crypto');

const hash = (password, salt) => crypto.scryptSync(password, salt, 32);
const user = (password, role, balance) => {
  const salt = crypto.randomBytes(16);
  return { salt, hash: hash(password, salt), role, balance };
};

const users = new Map([
  ['aiman', user('lab-aiman-pass', 'customer', 250.0)],
  ['admin', user('lab-admin-pass', 'admin', 0)],
]);

function checkLogin(username, password) {
  const u = users.get(username);
  if (!u || typeof password !== 'string') return null;
  return crypto.timingSafeEqual(u.hash, hash(password, u.salt)) ? u : null;
}

const allAccounts = () =>
  [...users].map(([username, u]) => ({ username, role: u.role, balance: u.balance }));

module.exports = { users, checkLogin, allAccounts };
