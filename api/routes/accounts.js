const express = require("express");
const router = express.Router();
const db = require("../db");

const USER_ID = 1;

router.get("/", async (req, res) => {
  const result = await db.query(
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
     WHERE a.user_id = $1
     ORDER BY a.id`,
    [USER_ID]
  );

  res.json(result.rows);
});

router.post("/", async (req, res) => {
  const { name, account_type, date_created, interest_rate, opening_balance } = req.body;

  const result = await db.query(
    `INSERT INTO accounts
    (user_id, name, account_type, date_created, interest_rate, opening_balance)
    VALUES ($1,$2,$3,$4,$5,$6)
    RETURNING *`,
    [USER_ID, name, account_type, date_created, interest_rate, opening_balance]
  );

  await db.query(
    `INSERT INTO balance_updates
    (account_id, update_date, balance)
    VALUES ($1,$2,$3)`,
    [result.rows[0].id, date_created, opening_balance]
  );

  res.json(result.rows[0]);
});

router.put("/:id", async (req, res) => {
  const { name, account_type, date_created, interest_rate, opening_balance } = req.body;

  const result = await db.query(
    `UPDATE accounts
     SET name=$1,
         account_type=$2,
         date_created=$3,
         interest_rate=$4,
         opening_balance=$5
     WHERE id=$6 AND user_id=$7
     RETURNING *`,
    [name, account_type, date_created, interest_rate, opening_balance, req.params.id, USER_ID]
  );

  res.json(result.rows[0]);
});

router.delete("/:id", async (req, res) => {
  await db.query("DELETE FROM accounts WHERE id=$1 AND user_id=$2", [
    req.params.id,
    USER_ID,
  ]);

  res.json({ message: "Account deleted" });
});

router.post("/:id/balance", async (req, res) => {
  const { update_date, balance } = req.body;

  const result = await db.query(
    `INSERT INTO balance_updates
    (account_id, update_date, balance)
    VALUES ($1,$2,$3)
    RETURNING *`,
    [req.params.id, update_date, balance]
  );

  res.json(result.rows[0]);
});

router.get("/:id/balances", async (req, res) => {
  const result = await db.query(
    `SELECT *
     FROM balance_updates
     WHERE account_id=$1
     ORDER BY update_date`,
    [req.params.id]
  );

  res.json(result.rows);
});

module.exports = router;