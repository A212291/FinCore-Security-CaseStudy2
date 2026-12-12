
CREATE TABLE IF NOT EXISTS ledger (
    id SERIAL PRIMARY KEY,
    description VARCHAR(100) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    transaction_type VARCHAR(30) NOT NULL
);

INSERT INTO ledger
    (description, amount, transaction_type)
VALUES
    ('Online Shopping Payment', 150.00, 'Payment'),
    ('Family Bank Transfer', 250.00, 'Transfer'),
    ('Monthly Salary Deposit', 3500.00, 'Deposit'),
    ('Electricity Bill Payment', 120.00, 'Payment'),
    ('Grocery Shopping', 85.50, 'Payment'),
    ('Savings Account Transfer', 500.00, 'Transfer');

SELECT * FROM ledger;
