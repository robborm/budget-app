const express = require("express");
const router = express.Router();
const db = require("../db");

const USER_ID = 1;

router.get("/", async (req, res) => {
  const result = await db.query(
    `SELECT *
     FROM incomes
     WHERE user_id=$1
     ORDER BY income_date, id`,
    [USER_ID]
  );

  res.json(result.rows);
});

router.post("/", async (req, res) => {
  const {
    name,
    income_date,
    end_date,
    frequency_type,
    frequency_interval,
    category,
    amount,
    payment_account_id,
  } = req.body;

  const result = await db.query(
    `INSERT INTO incomes
    (
      user_id,
      name,
      income_date,
      end_date,
      frequency,
      frequency_type,
      frequency_interval,
      category,
      amount,
      payment_account_id
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
    RETURNING *`,
    [
      USER_ID,
      name,
      income_date,
      end_date || null,
      frequency_type || "Monthly",
      frequency_type || "Monthly",
      frequency_interval || 1,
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
    income_date,
    end_date,
    frequency_type,
    frequency_interval,
    category,
    amount,
    payment_account_id,
  } = req.body;

  const result = await db.query(
    `UPDATE incomes
     SET name=$1,
         income_date=$2,
         end_date=$3,
         frequency=$4,
         frequency_type=$5,
         frequency_interval=$6,
         category=$7,
         amount=$8,
         payment_account_id=$9
     WHERE id=$10 AND user_id=$11
     RETURNING *`,
    [
      name,
      income_date,
      end_date || null,
      frequency_type || "Monthly",
      frequency_type || "Monthly",
      frequency_interval || 1,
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
  await db.query("DELETE FROM incomes WHERE id=$1 AND user_id=$2", [
    req.params.id,
    USER_ID,
  ]);

  res.json({ message: "Income deleted" });
});

module.exports = router;