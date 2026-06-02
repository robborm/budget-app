const express = require("express");
const router = express.Router();
const db = require("../db");

const USER_ID = 1;

function addDate(date, frequencyType) {
  const next = new Date(date);

  if (frequencyType === "Weekly") next.setDate(next.getDate() + 7);
  else if (frequencyType === "Four Weekly") next.setDate(next.getDate() + 28);
  else if (frequencyType === "Quarterly") next.setMonth(next.getMonth() + 3);
  else if (frequencyType === "Yearly") next.setFullYear(next.getFullYear() + 1);
  else next.setMonth(next.getMonth() + 1);

  return next;
}

function toDateOnly(date) {
  return date.toISOString().slice(0, 10);
}

function generateOccurrences(item, startField) {
  const results = [];

  let current = new Date(item[startField]);
  const end = item.end_date ? new Date(item.end_date) : null;

  const limit = new Date();
  limit.setMonth(limit.getMonth() + 12);

  while (current <= limit) {
    if (end && current > end) break;

    results.push({
      due_date: toDateOnly(current),
      forecast_amount: Number(item.amount),
    });

    const frequency = item.frequency_type || item.frequency || "Monthly";

    if (frequency === "One Off") break;

    current = addDate(current, frequency);
  }

  return results;
}

router.get("/income/:id/occurrences", async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM incomes WHERE id=$1 AND user_id=$2",
      [req.params.id, USER_ID]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "Income not found" });
    }

    res.json(generateOccurrences(result.rows[0], "income_date"));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/expense/:id/occurrences", async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM expenses WHERE id=$1 AND user_id=$2",
      [req.params.id, USER_ID]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "Expense not found" });
    }

    res.json(generateOccurrences(result.rows[0], "expense_date"));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/income", async (req, res) => {
  try {
    const { income_id, original_due_date, actual_amount } = req.body;

    const result = await db.query(
      `INSERT INTO income_actuals
       (income_id, original_due_date, actual_month, actual_amount)
       VALUES ($1,$2,$2,$3)
       ON CONFLICT (income_id, original_due_date)
       DO UPDATE SET actual_amount = EXCLUDED.actual_amount
       RETURNING *`,
      [income_id, original_due_date, actual_amount]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/expense", async (req, res) => {
  try {
    const { expense_id, original_due_date, actual_amount } = req.body;

    const result = await db.query(
      `INSERT INTO expense_actuals
       (expense_id, original_due_date, actual_month, actual_amount)
       VALUES ($1,$2,$2,$3)
       ON CONFLICT (expense_id, original_due_date)
       DO UPDATE SET actual_amount = EXCLUDED.actual_amount
       RETURNING *`,
      [expense_id, original_due_date, actual_amount]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const income = await db.query(
      `
      SELECT 
        ia.id,
        'income' AS type,
        i.name,
        ia.original_due_date,
        i.amount AS forecast_amount,
        ia.actual_amount
      FROM income_actuals ia
      JOIN incomes i ON i.id = ia.income_id
      WHERE i.user_id=$1
    `,
      [USER_ID]
    );

    const expenses = await db.query(
      `
      SELECT 
        ea.id,
        'expense' AS type,
        e.name,
        ea.original_due_date,
        e.amount AS forecast_amount,
        ea.actual_amount
      FROM expense_actuals ea
      JOIN expenses e ON e.id = ea.expense_id
      WHERE e.user_id=$1
    `,
      [USER_ID]
    );

    res.json([...income.rows, ...expenses.rows]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;