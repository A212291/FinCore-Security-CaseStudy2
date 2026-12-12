# FinCore Enterprise – Secure Programming Project

## Member Information

Name: NUR DHIYA SEFFIYA BINTI EKMAL REEZAL

Matric Number: A212109

Role: Member 2 – Web & Database Auditor

Course: TTTN3133 Secure Programming

## Project Overview

This project focuses on the analysis and mitigation of two security vulnerabilities in the FinCore banking system using a simulated local development environment.

## Assigned Vulnerabilities

### Flaw 2 – Cross-Site Request Forgery (CSRF)

- Vulnerability analysis
- Session management
- CSRF token generation and validation
- SameSite Strict cookie configuration
- Functional and security verification

### Flaw 4 – SQL Injection (SQLi)

- Conceptual vulnerability analysis
- PostgreSQL database configuration
- Parameterized SQL queries
- Secure ledger search functionality
- Functional verification

## Technology Stack

- Node.js
- Express.js
- JavaScript
- PostgreSQL
- pgAdmin 4
- HTML and CSS
- Visual Studio Code

## Project Structure

- flaw_02_csrf: CSRF implementation and testing evidence.
- flaw_04_sql_injection: SQL Injection analysis, secure implementation and testing evidence.
- github_content: Portfolio descriptions, reflections and demonstration links.
- videos: Recorded demonstration videos.

## Environment Requirements

- Node.js and npm
- PostgreSQL
- Web browser
- Required npm dependencies

Database credentials must be configured locally and must not be included in the shared repository.

## Local Setup Instructions

### Flaw 2 – CSRF

Install the required dependencies using `npm install`.

Run the secure application using `node secure.js`.

Open http://127.0.0.1:3000/ in a web browser.

### Flaw 4 – SQL Injection

Create a PostgreSQL database named `fincore_db` and execute the provided `database.sql` file.

Copy `.env.example` to a new file named `.env` and configure the local PostgreSQL credentials.

Install the required dependencies using `npm install`.

Verify the database connection using `node test_connection.js`.

Run the secure application using `node secure.js`.

Open http://127.0.0.1:3001/ in a web browser.

All commands must be executed from the respective flaw directory. Windows users may use `npm.cmd install` if PowerShell blocks npm scripts.

## Demonstration Videos

Flaw 2 – CSRF: https://youtu.be/tdgpE7iOjHQ?si=hJrm5YGCuRcx31_x 

Flaw 4 – SQL Injection: https://youtu.be/v6cQsVOKK5g?si=nzutFxdrA_x2Xclm 

## Testing Limitations

CSRF token validation and secure SQL query functionality were verified in a local environment. Complete cross-site CSRF exploitation and live SQL Injection exploitation were not demonstrated. Before-and-after SAST results have not yet been verified.

## Disclaimer

This project is developed for educational purposes using simulated banking transactions and dummy accounts in a local development environment.