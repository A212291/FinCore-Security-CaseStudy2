const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const vulnerable = require('./vulnerable/server');
const secure = require('./secure/server');

const SECRET = crypto.randomBytes(32).toString('hex');
const EVIL = 'http://evil.example';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const FORGED = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: 'admin', role: 'admin' })}.`;
const claims = { subject: 'admin', issuer: secure.ISSUER, audience: secure.AUDIENCE };

async function withServer(app, fn) {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    await fn((path, options) => fetch(base + path, options));
  } finally {
    server.close();
  }
}
const bearer = (token) => ({ headers: { Authorization: `Bearer ${token}` } });
const adminStatus = async (call, token) => (await call('/api/v2/admin/accounts', bearer(token))).status;
const login = async (call, username, password) => (await (await call('/api/v2/login', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password }),
})).json()).token;

test('vulnerable: unsigned "none" token gets admin access', () =>
  withServer(vulnerable.createApp(SECRET), async (call) => {
    assert.strictEqual(await adminStatus(call, FORGED), 200);
  }));

test('vulnerable: any origin is reflected with credentials', () =>
  withServer(vulnerable.createApp(SECRET), async (call) => {
    const res = await call('/api/v2/me', { headers: { Origin: EVIL } });
    assert.strictEqual(res.headers.get('access-control-allow-origin'), EVIL);
    assert.strictEqual(res.headers.get('access-control-allow-credentials'), 'true');
  }));

test('secure: unsigned, wrong-key, wrong-algorithm and expired tokens are rejected', () =>
  withServer(secure.createApp(SECRET), async (call) => {
    const bad = [
      FORGED,
      jwt.sign({}, 'x'.repeat(40), claims),
      jwt.sign({}, SECRET, { ...claims, algorithm: 'HS512' }),
      jwt.sign({ exp: Math.floor(Date.now() / 1000) - 60 }, SECRET, claims),
    ];
    for (const token of bad) assert.strictEqual(await adminStatus(call, token), 401);
  }));

test('secure: real admin allowed, customer refused even if the token claims admin', () =>
  withServer(secure.createApp(SECRET), async (call) => {
    assert.strictEqual(await adminStatus(call, await login(call, 'admin', 'lab-admin-pass')), 200);
    assert.strictEqual(await adminStatus(call, await login(call, 'aiman', 'lab-aiman-pass')), 403);
    const claimsAdmin = jwt.sign({ role: 'admin' }, SECRET, { ...claims, subject: 'aiman' });
    assert.strictEqual(await adminStatus(call, claimsAdmin), 403);
  }));

test('secure: unknown origin gets no CORS headers, trusted origin does', () =>
  withServer(secure.createApp(SECRET), async (call) => {
    const evil = await call('/api/v2/me', { headers: { Origin: EVIL } });
    assert.strictEqual(evil.headers.get('access-control-allow-origin'), null);
    const ok = await call('/api/v2/me', { method: 'OPTIONS', headers: { Origin: 'https://app.fincore.example' } });
    assert.strictEqual(ok.status, 204);
    assert.strictEqual(ok.headers.get('access-control-allow-origin'), 'https://app.fincore.example');
  }));

test('secure: refuses to start with a weak secret', () => {
  assert.throws(() => secure.createApp('secret'), /at least 32/);
});
