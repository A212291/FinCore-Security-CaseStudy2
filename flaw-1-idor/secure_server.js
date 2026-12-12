const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());
app.set('json spaces', 2);

const JWT_SECRET = 'fincore_demo_secret_2026';

let accounts = [
  { id: 1001, owner_id: 'user_victim', username: 'victim', balance: 1000.00 },
  { id: 1002, owner_id: 'user_attacker', username: 'attacker', balance: 1000.00 }
];

function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Missing token' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
}

app.post('/api/v2/login', (req, res) => {
  const { username } = req.body;
  const account = accounts.find(a => a.username === username);
  if (!account) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign(
    { id: account.owner_id, username: account.username, account_id: account.id },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
  res.json({ status: 'authenticated', user: account.username, account_id: account.id, token });
});

app.post('/api/v2/transfer', authenticate, (req, res) => {
  const userId = req.user.id;
  const { sender_acc, receiver_acc, amount } = req.body;

  const amt = Number(amount);
  if (
    !Number.isInteger(sender_acc) ||
    !Number.isInteger(receiver_acc) ||
    !Number.isFinite(amt) ||
    amt <= 0 ||
    amt > 10000 ||
    sender_acc === receiver_acc
  ) {
    return res.status(400).json({ error: 'Invalid request' });
  }

  // Complete Mediation: Verify account ownership server-side
  const sender = accounts.find(a => a.id === sender_acc);
  if (!sender || String(sender.owner_id) !== String(userId)) {
    console.warn(`\n🛡️  [SECURITY ALERT] TRANSFER_DENIED | User: ${userId} tried to debit Account: ${sender_acc}`);
    console.table(accounts);
    return res.status(403).json({
      http_status: '403 Forbidden',
      error: 'Forbidden',
      reason: 'Ownership verification failed'
    });
  }

  if (sender.balance < amt) {
    return res.status(400).json({ error: 'Insufficient funds' });
  }

  const receiver = accounts.find(a => a.id === receiver_acc);
  if (!receiver) {
    return res.status(400).json({ error: 'Invalid request' });
  }

  sender.balance -= amt;
  receiver.balance += amt;

  console.log(`\n✅ [AUDIT] TRANSFER_OK | User: ${userId} transferred RM${amt} from ${sender_acc} to ${receiver_acc}`);
  console.table(accounts);
  return res.status(200).json({
    http_status: '200 OK',
    status: 'success',
    victim_balance: receiver.balance,
    attacker_balance: sender.balance
  });
});

app.listen(3000, () => {
  console.log('🛡️  [SECURE] FinCore API running on http://localhost:3000');
  console.table(accounts);
});