# Flaw 5: Broken JWT Verification and Permissive CORS (FinCore, Case Study 2)

API Gateway Router | Topic C10 API Security | Taxonomy: API Abuse & Encapsulation |
OWASP A01:2025 Broken Access Control | CWE-347, CWE-942

> `vulnerable/` and `attacker/` are for your own machine only, with the fake data provided.

## Setup (Node.js 20 or newer)

```bash
npm install
npm run vulnerable   # http://localhost:3000
npm run secure       # http://localhost:3001  (second terminal)
npm run attacker     # http://localhost:4000  (third terminal)
npm test             # 6 automated checks
```

Lab logins: `aiman / lab-aiman-pass` (customer), `admin / lab-admin-pass` (admin).

## Exploit A: forged "none" token

1. Open http://localhost:3000, click **Log in as aiman**, then **Call admin API**: `403`.
2. Click **Forge admin token**. The header says `"alg":"none"` and the signature is empty.
3. Click **Call admin API**: `200`, all accounts are returned.

## Exploit B: cross-origin data theft

1. Log in on http://localhost:3000.
2. Open http://localhost:4000/?port=3000: the attacker page reads your balance.
3. Log in on http://localhost:3001 and open http://localhost:4000/?port=3001: blocked.

## Root cause

- The gateway lets the token's own header decide whether the signature is checked.
- It copies any request `Origin` into `Access-Control-Allow-Origin` and allows credentials.

Note: browsers refuse a literal `*` together with credentials. The exploitable form of this flaw is
**reflecting the caller's origin**, which is what the code does.

## Fix (`secure/server.js`)

| Control | Stops |
|---|---|
| `jwt.verify` with `algorithms: ['HS256']` | `none` and unexpected algorithms |
| Issuer, audience and 15 minute expiry checks | Tokens made for another service, old tokens |
| Secret from `JWT_SECRET`, at least 32 characters | Hardcoded or weak keys |
| Role read from server data, not from the token | Claimed privileges |
| CORS exact-match allow-list and `Vary: Origin` | Unknown websites reading responses |
| `HttpOnly`, `SameSite=Strict` cookie | Script access, cross-site requests |
| Log rejected tokens, generic errors | Silent attacks, information leaks |

Limits of the lab:
- Ports on `localhost` are different origins but the same *site*, so `SameSite` does not block
  Exploit B here; the CORS allow-list does.
- The lab runs on HTTP. The cookie's `Secure` flag is on only when `NODE_ENV=production`.
- Without `JWT_SECRET` the lab creates a random key at start. Set the variable in real deployments.
- Not included: logout or token revocation, login rate limiting.

## Data flow diagram

```mermaid
flowchart LR
  U[Customer browser]
  E[Attacker website]
  subgraph TB[Trust boundary: API gateway]
    G((Verify JWT and CORS))
    A[(accounts)]
  end
  U -- login, token --> G
  E -. forged token .-> G
  E -. script in victim browser .-> U
  G -- response --> U
  G <--> A
```

## STRIDE (this flaw)

| Threat | Risk | Mitigation |
|---|---|---|
| Spoofing | Forged token pretends to be any user | Signature check with a fixed algorithm |
| Tampering | Claims such as `role` are edited | Signature check, server-side role |
| Elevation of privilege | Customer becomes admin | Role check against server data |
| Information disclosure | Other websites read financial data | CORS allow-list |
| Repudiation | Forgery attempts leave no trace | Log rejected tokens |
| Denial of service | Large request bodies | 1 kB body limit; add rate limiting |

## SAST results

| Tool | `vulnerable/` | `secure/` |
|---|---|---|
| Semgrep 1.189.0 with our rules `sast/jwt-cors-rules.yml` | 2 findings | 0 findings |
| njsscan 1.0.2, default rules | 1 finding (CORS line) | 0 findings |

```bash
semgrep scan --config sast/jwt-cors-rules.yml vulnerable secure
njsscan vulnerable secure
```

Triage of the njsscan finding: the line is a real problem (true positive), but the label is wrong.
It reports header injection (CWE-644); the actual issue is a permissive CORS policy (CWE-942).
njsscan did not detect the `none` algorithm bypass (false negative).
Our Semgrep rules match these specific patterns only.

## References

- https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/
- https://cwe.mitre.org/data/definitions/347.html
