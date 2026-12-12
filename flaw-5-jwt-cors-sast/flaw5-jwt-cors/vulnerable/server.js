// !!! INTENTIONALLY VULNERABLE - for the lab demo only. Never deploy. !!!
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const jwt = require('jsonwebtoken');
const { users, checkLogin, allAccounts } = require('../data');
const { readToken } = require('../cookie');

const decode = (part) => JSON.parse(Buffer.from(part, 'base64url').toString());

function createApp(secret = crypto.randomBytes(32).toString('hex')) {
  // FLAW 5a: the token itself decides whether its signature gets checked
  function verifyToken(token) {
    const [header, payload] = token.split('.');
    if (decode(header).alg === 'none') return decode(payload);
    return jwt.verify(token, secret);
  }

  const app = express();
  app.use(express.json());

  // FLAW 5b: any website's Origin is echoed back, with credentials allowed
  app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', req.headers.origin || '*');
    res.set('Access-Control-Allow-Credentials', 'true');
    next();
  });
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.post('/api/v2/login', (req, res) => {
    const { username, password } = req.body || {};
    const user = checkLogin(username, password);
    if (!user) return res.status(401).json({ error: 'Wrong username or password' });
    const token = jwt.sign({ sub: username, role: user.role }, secret, { expiresIn: '15m' });
    res.cookie('token', token, { httpOnly: true });
    res.json({ token });
  });

  const auth = (req, res, next) => {
    try {
      req.claims = verifyToken(readToken(req));
      next();
    } catch {
      res.status(401).json({ error: 'Not authenticated' });
    }
  };

  app.get('/api/v2/me', auth, (req, res) => {
    const user = users.get(req.claims.sub);
    res.json({ username: req.claims.sub, balance: user ? user.balance : null });
  });

  app.get('/api/v2/admin/accounts', auth, (req, res) => {
    if (req.claims.role !== 'admin') return res.status(403).json({ error: 'Admins only' });
    res.json(allAccounts());
  });
  return app;
}

if (require.main === module) {
  createApp().listen(3000, 'localhost', () => console.log('VULNERABLE app on http://localhost:3000'));
}

module.exports = { createApp };
