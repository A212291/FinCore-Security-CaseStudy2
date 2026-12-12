
const express = require("express");
const session = require("express-session");

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: false }));

app.use(session({
    secret: "local-classroom-demo-only",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax"
    }
}));

// Dummy account for local testing
let account = {
    username: "DemoUser",
    password: "DemoPassword123"
};

// Demo login
app.get("/", (req, res) => {
    req.session.user = account.username;
    res.redirect("/account/security");
});

// Security settings page
app.get("/account/security", (req, res) => {
    if (!req.session.user) {
        return res.status(401).send("Please log in.");
    }

    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>FinCore - Security Settings</title>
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
                    max-width: 420px;
                    margin: 60px auto;
                    padding: 35px;
                    border-radius: 12px;
                    box-shadow: 0 4px 20px #00000015;
                }
                input {
                    width: 100%;
                    padding: 12px;
                    margin: 12px 0;
                    box-sizing: border-box;
                    border: 1px solid #ccc;
                    border-radius: 6px;
                }
                button {
                    width: 100%;
                    padding: 13px;
                    background: #142c46;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                }
                .notice {
                    color: #b45309;
                    background: #fff4dd;
                    padding: 12px;
                    border-radius: 6px;
                    font-size: 13px;
                }
            </style>
        </head>
        <body>
            <header>FinCore | Digital Banking</header>
            <div class="card">
                <p class="notice">
                    Vulnerable Version - Local Security Lab
                </p>
                <h2>Security Settings</h2>
                <p>Welcome, DemoUser</p>
                <hr>
                <h3>Change Password</h3>

                <form method="POST"
                    action="/account/security/update-password">

                    <label>New Password</label>

                    <input type="password"
                        name="newPassword" required>

                    <button type="submit">
                        Update Password
                    </button>
                </form>
            </div>
        </body>
        </html>
    `);
});

// Vulnerable password update endpoint
app.post("/account/security/update-password", (req, res) => {

    if (!req.session.user) {
        return res.status(401).send("Unauthorized");
    }

    // Missing CSRF token validation
    account.password = req.body.newPassword;

    res.send(`
        <h2>Password updated successfully.</h2>
        <p>Local demonstration account only.</p>
        <a href="/account/security">Back to Settings</a>
    `);
});

app.listen(PORT, "127.0.0.1", () => {
    console.log("FinCore Vulnerable CSRF Demo");
    console.log("http://127.0.0.1:" + PORT);
});
