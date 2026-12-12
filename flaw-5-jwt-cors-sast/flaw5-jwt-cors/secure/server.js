// Refactored: strict JWT verification + server-side roles + CORS allow-list
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const jwt = require('jsonwebtoken');
const { users, checkLogin, allAccounts } = require('../data');
const { readToken } = require('../cookie');

const ISSUER = 'fincore-auth';
const AUDIENCE = 'fincore-api';
// Only these front ends may call the API from another origin
const ALLOWED_ORIGINS = new Set(['https://app.fincore.example']);

function createApp(secret) {
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters');

  const app = express();
  app.disable('x-powered-by');

  // CORS: exact-match allow-list, never reflect an unknown origin
  app.use((req, res, next) => {
    res.vary('Origin');
    const { origin } = req.headers;
    if (ALLOWED_ORIGINS.has(origin)) {
      res.set('Access-Control-Allow-Origin', origin);
      res.set('Access-Control-Allow-Credentials', 'true');
      if (req.method === 'OPTIONS') {
        res.set('Access-Control-Allow-Methods', 'GET, POST');
        res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type');
        return res.sendStatus(204);
      }
    }
    next();
  });
  app.use(express.json({ limit: '1kb' }));
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.post('/api/v2/login', (req, res) => {
    const { username, password } = req.body || {};
    if (!checkLogin(username, password)) {
      return res.status(401).json({ error: 'Wrong username or password' });
    }
    const token = jwt.sign({}, secret, {
      algorithm: 'HS256', subject: username, issuer: ISSUER, audience: AUDIENCE, expiresIn: '15m',
    });
    res.cookie('token', token, {
      httpOnly: true, sameSite: 'strict', maxAge: 15 * 60 * 1000,
      secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    });
    res.json({ token });
  });

  const auth = (req, res, next) => {
    try {
      // The SERVER chooses the algorithm; "none" and all others are refused
      const claims = jwt.verify(readToken(req), secret, {
        algorithms: ['HS256'], issuer: ISSUER, audience: AUDIENCE, maxAge: '15m',
      });
      const user = users.get(claims.sub);
      if (!user) throw new Error('unknown user');
      req.user = { username: claims.sub, role: user.role, balance: user.balance }; // role from server data
      next();
    } catch (err) {
      console.warn(`Rejected token on ${req.path}: ${err.message}`); // audit trail
      res.status(401).json({ error: 'Not authenticated' });
    }
  };

  app.get('/api/v2/me', auth, (req, res) => {
    res.json({ username: req.user.username, balance: req.user.balance });
  });

  app.get('/api/v2/admin/accounts', auth, (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admins only' });
    res.json(allAccounts());
  });

  // Generic errors: no stack traces to the client
  app.use((err, req, res, next) => {
    console.error(err.message);
    res.status(err.status || 500).json({ error: 'Request could not be processed' });
  });
  return app;
}

if (require.main === module) {
  // No hardcoded secret. For the lab, a random one is made if the variable is not set.
  const secret = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
  createApp(secret).listen(3001, 'localhost', () => console.log('SECURE app on http://localhost:3001'));
}

module.exports = { createApp, ISSUER, AUDIENCE };
