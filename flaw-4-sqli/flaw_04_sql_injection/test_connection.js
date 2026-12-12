
require("dotenv").config();

const { Pool } = require("pg");

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

async function testConnection() {
    try {
        const result = await pool.query(
            "SELECT COUNT(*) FROM ledger"
        );

        console.log("Database connected successfully!");
        console.log("Database: fincore_db");
        console.log("Total transactions:", result.rows[0].count);

    } catch (error) {
        console.error("Connection failed:", error.message);
    } finally {
        await pool.end();
    }
}

testConnection();
