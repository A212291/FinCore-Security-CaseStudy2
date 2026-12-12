const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());
app.set('json spaces', 2); // Format JSON dengan kemas

const JWT_SECRET = 'fincore_demo_secret_2026';

// Simulated PostgreSQL Database (In-Memory)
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
  const { sender_acc, receiver_acc, amount } = req.body;

  const sender = accounts.find(a => a.id === sender_acc);
  const receiver = accounts.find(a => a.id === receiver_acc);

  if (!sender || !receiver) {
    return res.status(404).json({ error: 'Account not found' });
  }

  // FLAW: Missing ownership check
  sender.balance -= amount;
  receiver.balance += amount;

  console.log(`\n[EXPLOIT EXECUTED] Debited RM${amount} from Account ${sender_acc} -> Account ${receiver_acc}`);
  console.table(accounts); 

  return res.status(200).json({
    http_status: '200 OK',
    status: 'success',
    message: `Transferred RM${amount} from ${sender_acc} to ${receiver_acc}`,
    victim_balance: sender.balance,
    attacker_balance: receiver.balance
  });
});

app.listen(3000, () => {
  console.log('🚨 [VULNERABLE] FinCore API running on http://localhost:3000');
  console.table(accounts);
});