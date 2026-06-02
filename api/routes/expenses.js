const express = require("express");
const router = express.Router();
const db = require("../db");

const USER_ID = 1;

router.get("/", async (req, res) => {
  const result = await db.query(
    `SELECT *
     FROM expenses
     WHERE user_id=$1
     ORDER BY expense_date, id`,
    [USER_ID]
  );

  res.json(result.rows);
});

router.post("/", async (req, res) => {
  const {
    name,
    expense_date,
    end_date,
    frequency_type,
    frequency_interval,
    importance,
    category,
    amount,
    payment_account_id,
  } = req.body;

  const result = await db.query(
    `INSERT INTO expenses
    (
      user_id,
      name,
      expense_date,
      end_date,
      frequency,
      frequency_type,
      frequency_interval,
      importance,
      category,
      amount,
      payment_account_id
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
    RETURNING *`,
    [
      USER_ID,
      name,
      expense_date,
      end_date || null,
      frequency_type || "Monthly",
      frequency_type || "Monthly",
      frequency_interval || 1,
      importance,
      category,
      amount,
      payment_account_id || null,
    ]
  );

  res.json(result.rows[0]);
});

router.put("/:id", async (req, res) => {
  const {
    name,
    expense_date,
    end_date,
    frequency_type,
    frequency_interval,
    importance,
    category,
    amount,
    payment_account_id,
  } = req.body;

  const result = await db.query(
    `UPDATE expenses
     SET name=$1,
         expense_date=$2,
         end_date=$3,
         frequency=$4,
         frequency_type=$5,
         frequency_interval=$6,
         importance=$7,
         category=$8,
         amount=$9,
         payment_account_id=$10
     WHERE id=$11 AND user_id=$12
     RETURNING *`,
    [
      name,
      expense_date,
      end_date || null,
      frequency_type || "Monthly",
      frequency_type || "Monthly",
      frequency_interval || 1,
      importance,
      category,
      amount,
      payment_account_id || null,
      req.params.id,
      USER_ID,
    ]
  );

  res.json(result.rows[0]);
});

router.delete("/:id", async (req, res) => {
  await db.query(
    "DELETE FROM expenses WHERE id=$1 AND user_id=$2",
    [req.params.id, USER_ID]
  );

  res.json({ message: "Expense deleted" });
});

module.exports = router;