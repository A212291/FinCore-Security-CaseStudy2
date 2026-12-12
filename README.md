# FinCore Enterprise – Secure Programming Project

## Group Information

**Course:** TTTN3133 Secure Programming (Semester I 2026/2027)  
**Institution:** Faculty of Information Science and Technology (FTSM), Universiti Kebangsaan Malaysia (UKM)  
**Live e-Portfolio:** https://your-username.github.io/FinCore-Security-CaseStudy2/

| Member | Name | Matric Number | Assigned Scope |
| :--- | :--- | :--- | :--- |
| **Member 1** | NUR IMAN DARWISY BINTI FAUZI | A212291 | System Architecture (DFD/STRIDE) & Flaw 1 (IDOR) |
| **Member 2** | NUR DHIYA SEFFIYA BINTI EKMAL REEZAL | A212109 | Flaw 2 (CSRF) & Flaw 4 (SQL Injection) |
| **Member 3** | NUR ALIYA NAJWA BINTI SUKRI | A212086 | Flaw 3 (Weak Hashing & PRNG) & Flaw 6 (Race Condition) |
| **Member 4** | ALIFYA FAZILATUN NISA | A222944 | Flaw 5 (Broken JWT & Permissive CORS) & SAST Auditing |

## Project Overview

This project focuses on the architectural threat modeling (DFD and STRIDE), root-cause analysis, and secure mitigation of six critical security vulnerabilities in the FinCore Enterprise P2P Payment Gateway & Banking API using simulated local development environments.

## Assigned Vulnerabilities

### Flaw 1 – Parameter Tampering / IDOR (BOLA)
- Server-side ownership verification (`owner_id === req.user.id`) enforcing Complete Mediation
- Strict input allowlisting and format validation
- JWT-derived caller identity enforcement

### Flaw 2 – Cross-Site Request Forgery (CSRF)
- Vulnerability analysis and session management
- Synchronizer anti-CSRF token generation and server-side validation
- `SameSite=Strict` and `HttpOnly` cookie configuration
- Functional and security verification

### Flaw 3 – Insecure Password Storage & Weak PRNG
- Migration from unsalted MD5 to adaptive `bcrypt` hashing (cost factor 12) with 128-bit salts
- Removal of password hash exposure from registration API responses
- Cryptographically secure 6-digit OTP generation using `crypto.randomInt()`

### Flaw 4 – Dynamic SQL Injection (SQLi)
- Conceptual vulnerability analysis and PostgreSQL database configuration
- Parameterized SQL queries (`$1`) separating SQL logic from user input
- Secure ledger search functionality with generic error handling
- Functional verification

### Flaw 5 – Broken JWT Signature Verification & Permissive CORS
- Strict `HS256` algorithm pinning and issuer/audience claim validation
- Server-side database role resolution instead of trusting client JWT claims
- Exact-match CORS origin allowlist policy and automated Semgrep/njsscan SAST rules

### Flaw 6 – Balance Race Condition (TOCTOU Double-Spend)
- Serialized atomic transactions using `BEGIN IMMEDIATE` and mutex locking
- Database-level `CHECK (balance >= 0)` integrity constraint
- Concurrent request verification testing

## Technology Stack

- **Backend & Runtime:** Node.js, Express.js, JavaScript
- **Databases:** PostgreSQL (pgAdmin 4), SQLite
- **Frontend:** HTML5, CSS3
- **Security & SAST Tools:** `jsonwebtoken`, `bcrypt`, Node.js `crypto`, Semgrep, njsscan
- **Development Environment:** Visual Studio Code, cURL / PowerShell

## Project Structure

- `index.html`: Group e-Portfolio webpage hosted via GitHub Pages.
- `flaw-1-idor/`: Parameter Tampering / IDOR vulnerable and secure server implementations.
- `flaw-2-csrf/`: CSRF implementation, screenshots, and testing evidence.
- `flaw-3-crypto-prng/`: Weak password hashing & PRNG remediation and exploit script.
- `flaw-4-sqli/`: SQL Injection database setup, secure implementation, and testing evidence.
- `flaw-5-jwt-cors-sast/`: Broken JWT & CORS gateway implementations, custom Semgrep rules, and tests.
- `flaw-6-race-condition/`: Balance race condition remediation and concurrency attack script.

## Environment Requirements

- Node.js and npm
- PostgreSQL (for Flaw 4)
- Web browser
- Required npm dependencies (`npm install`)

Database credentials must be configured locally via `.env` and must not be included in the shared repository.

## Local Setup Instructions

All commands must be executed from the respective flaw directory. Windows users may use `npm.cmd install` if PowerShell blocks npm scripts.

### Flaw 1 – Parameter Tampering / IDOR
```bash
cd flaw-1-idor
npm install
node vulnerable_server.js   # Vulnerable version
node secure_server.js       # Secure version
```

### Flaw 2 – CSRF
```bash
cd flaw-2-csrf/flaw_02_csrf
npm install
node secure.js
# Open http://127.0.0.1:3000/ in a web browser
```

### Flaw 3 – Weak Password Storage & PRNG
```bash
cd flaw-3-crypto-prng
npm install
node secure-server.js
node attack-flaw3.js        # Run exploit verification
```

### Flaw 4 – SQL Injection
1. Create a PostgreSQL database named `fincore_db` and execute the provided `database.sql` file.
2. Copy `.env.example.txt` to a new file named `.env` and configure the local PostgreSQL credentials.
```bash
cd flaw-4-sqli/flaw_04_sql_injection
npm install
node test_connection.js     # Verify database connection
node secure.js
# Open http://127.0.0.1:3001/ in a web browser
```

### Flaw 5 – Broken JWT & Permissive CORS
```bash
cd flaw-5-jwt-cors-sast/flaw5-jwt-cors
npm install
node secure/server.js
npm test                    # Run gateway verification tests
```

### Flaw 6 – Balance Race Condition
```bash
cd flaw-6-race-condition
npm install
node secure-server.js
node attack-flaw6.js        # Run concurrent double-spend test
```

## Demonstration Videos

- **Flaw 1 – Parameter Tampering / IDOR:** https://youtu.be/l9VrG1dlRP0
- **Flaw 2 – CSRF:** https://youtu.be/tdgpE7iOjHQ
- **Flaw 3 – Weak Password Storage & PRNG:** https://youtu.be/yUpHQPlXWWY
- **Flaw 4 – SQL Injection:** https://youtu.be/v6cQsVOKK5g
- **Flaw 5 – Broken JWT & Permissive CORS:** https://youtu.be/7D0mLS7I5-w
- **Flaw 6 – Balance Race Condition:** https://youtu.be/jFriit0RbSc

## Disclaimer

This project is developed strictly for educational purposes under course TTTN3133 Secure Programming using simulated banking transactions and dummy accounts in a local development environment.