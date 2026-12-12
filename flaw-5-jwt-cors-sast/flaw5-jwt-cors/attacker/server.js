// Lab "malicious website" on a different origin. It only talks to the local lab apps.
const path = require('path');
const express = require('express');
const app = express();
app.use(express.static(__dirname, { index: 'index.html' }));
app.listen(4000, 'localhost', () => console.log('Attacker page on http://localhost:4000'));
