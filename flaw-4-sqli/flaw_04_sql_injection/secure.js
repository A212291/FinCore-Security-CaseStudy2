
require("dotenv").config();

const express = require("express");
const { Pool } = require("pg");

const app = express();
const PORT = 3001;

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));
}

app.get("/", (req, res) => {
    res.redirect("/api/v2/ledger/search");
});

app.get("/api/v2/ledger/search", async (req, res) => {

    const keyword = typeof req.query.keyword === "string"
        ? req.query.keyword : "";

    try {
        const result = await pool.query(
            "SELECT * FROM ledger WHERE description ILIKE $1 ORDER BY id",
            ["%" + keyword + "%"]
        );

        const rows = result.rows.map(row => `
            <tr>
                <td>${escapeHtml(row.id)}</td>
                <td>${escapeHtml(row.description)}</td>
                <td>RM ${escapeHtml(row.amount)}</td>
                <td>${escapeHtml(row.transaction_type)}</td>
            </tr>
        `).join("");

        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>FinCore - Ledger Search</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        background: #eef2f7;
                        margin: 0;
                    }
                    header {
                        background: #142c46;
                        color: white;
                        padding: 22px 40px;
                        font-size: 25px;
                        font-weight: bold;
                    }
                    .card {
                        background: white;
                        max-width: 850px;
                        margin: 50px auto;
                        padding: 35px;
                        border-radius: 12px;
                        box-shadow: 0 4px 20px #00000015;
                    }
                    input {
                        padding: 12px;
                        width: 65%;
                        border: 1px solid #ccc;
                        border-radius: 6px;
                    }
                    button {
                        padding: 12px 25px;
                        background: #142c46;
                        color: white;
                        border: none;
                        border-radius: 6px;
                        cursor: pointer;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 20px;
                    }
                    th, td {
                        padding: 14px;
                        text-align: left;
                        border-bottom: 1px solid #ddd;
                    }
                    th {
                        background: #142c46;
                        color: white;
                    }
                    .notice {
                        background: #dcfce7;
                        color: #166534;
                        padding: 12px;
                        border-radius: 6px;
                    }
                </style>
            </head>
            <body>
                <header>FinCore | Digital Banking</header>

                <div class="card">
                    <p class="notice">
                        Secure Version - SQL Injection Protection Enabled
                    </p>

                    <h2>Transaction Ledger Search</h2>
                    <p>Search your banking transactions.</p>

                    <form method="GET"
                        action="/api/v2/ledger/search">

                        <input type="text"
                            name="keyword"
                            placeholder="Enter search keyword"
                            value="${escapeHtml(keyword)}">

                        <button type="submit">Search</button>
                    </form>

                    <p>Results found: ${result.rowCount}</p>

                    <table>
                        <tr>
                            <th>ID</th>
                            <th>Description</th>
                            <th>Amount</th>
                            <th>Type</th>
                        </tr>
                        ${rows}
                    </table>
                </div>
            </body>
            </html>
        `);

    } catch (error) {
        console.error(error.message);
        res.status(500).send("Database query failed.");
    }
});

app.listen(PORT, "127.0.0.1", () => {
    console.log("FinCore SQL Injection Lab");
    console.log("http://127.0.0.1:" + PORT);
});
