const express = require("express");
const router = express.Router();
const db = require("../db");

const USER_ID = 1;

router.get("/", async (req, res) => {
  const incomeResult = await db.query(
    `SELECT COALESCE(SUM(amount),0) AS total
     FROM incomes
     WHERE user_id=$1`,
    [USER_ID]
  );

  const expenseResult = await db.query(
    `SELECT COALESCE(SUM(amount),0) AS total
     FROM expenses
     WHERE user_id=$1`,
    [USER_ID]
  );

  const accountsResult = await db.query(
    `SELECT a.*,
      COALESCE(b.balance, a.opening_balance) AS current_balance
     FROM accounts a
     LEFT JOIN LATERAL (
       SELECT balance
       FROM balance_updates
       WHERE account_id = a.id
       ORDER BY update_date DESC
       LIMIT 1
     ) b ON true
     WHERE a.user_id=$1
     ORDER BY a.id`,
    [USER_ID]
  );

  const income = Number(incomeResult.rows[0].total);
  const expenses = Number(expenseResult.rows[0].total);
  const surplus = income - expenses;

  const cashAndSavings = accountsResult.rows
    .filter((a) => ["Current Account", "Savings"].includes(a.account_type))
    .reduce((sum, a) => sum + Number(a.current_balance), 0);

  const mortgageOutstanding = accountsResult.rows
    .filter((a) => a.account_type === "Mortgage")
    .reduce((sum, a) => sum + Math.abs(Number(a.current_balance)), 0);

  const consumerDebt = accountsResult.rows
    .filter((a) => ["Credit Card", "Loan"].includes(a.account_type))
    .reduce((sum, a) => sum + Math.abs(Number(a.current_balance)), 0);

  const netPosition = cashAndSavings - consumerDebt;

  res.json({
    income,
    expenses,
    surplus,
    cashAndSavings,
    mortgageOutstanding,
    consumerDebt,
    netPosition,
    accounts: accountsResult.rows,
  });
});

module.exports = router;