DROP TABLE IF EXISTS balance_updates;
DROP TABLE IF EXISTS expenses;
DROP TABLE IF EXISTS incomes;
DROP TABLE IF EXISTS accounts;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE accounts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  account_type TEXT NOT NULL,
  date_created DATE NOT NULL,
  interest_rate NUMERIC(6,3) DEFAULT 0,
  opening_balance NUMERIC(12,2) DEFAULT 0
);

CREATE TABLE balance_updates (
  id SERIAL PRIMARY KEY,
  account_id INTEGER REFERENCES accounts(id) ON DELETE CASCADE,
  update_date DATE NOT NULL,
  balance NUMERIC(12,2) NOT NULL
);

CREATE TABLE incomes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  income_date DATE NOT NULL,
  frequency TEXT NOT NULL,
  category TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL
);

CREATE TABLE expenses (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  expense_date DATE NOT NULL,
  frequency TEXT NOT NULL,
  importance TEXT NOT NULL,
  category TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL
);

INSERT INTO users (name) VALUES ('Niki');

INSERT INTO accounts
(user_id, name, account_type, date_created, interest_rate, opening_balance)
VALUES
(1, 'Current Account', 'Current Account', '2026-01-01', 0, 2500),
(1, 'Savings Account', 'Savings', '2026-01-01', 4.1, 5000),
(1, 'M&S Credit Card', 'Credit Card', '2026-01-01', 0, -8500),
(1, 'Tesco Credit Card', 'Credit Card', '2026-01-01', 0, -6300),
(1, 'Mortgage', 'Mortgage', '2026-01-01', 4.5, -188000);

INSERT INTO balance_updates
(account_id, update_date, balance)
VALUES
(1, '2026-01-01', 2500),
(2, '2026-01-01', 5000),
(3, '2026-01-01', -8500),
(4, '2026-01-01', -6300),
(5, '2026-01-01', -188000);

INSERT INTO incomes
(user_id, name, income_date, frequency, category, amount)
VALUES
(1, 'Niki Pay', '2026-01-01', 'Recurring', 'Wages', 4060),
(1, 'Child Benefit', '2026-01-01', 'Recurring', 'Benefits', 179.80);

INSERT INTO expenses
(user_id, name, expense_date, frequency, importance, category, amount)
VALUES
(1, 'Mortgage Payment', '2026-01-01', 'Recurring', 'Mandatory', 'Household', 1102.08),
(1, 'Council Tax', '2026-01-01', 'Recurring', 'Mandatory', 'Household', 190),
(1, 'Energy', '2026-01-01', 'Recurring', 'Mandatory', 'Household', 125),
(1, 'Food', '2026-01-01', 'Recurring', 'Mandatory', 'Food', 570),
(1, 'Fuel', '2026-01-01', 'Recurring', 'Optional', 'Transport', 100),
(1, 'Spotify', '2026-01-01', 'Recurring', 'Luxury', 'Subscription', 5.99),
(1, 'ChatGPT', '2026-01-01', 'Recurring', 'Optional', 'Subscription', 18.50),
(1, 'Golf Membership', '2026-01-01', 'Recurring', 'Luxury', 'Entertainment', 75);