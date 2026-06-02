const express = require("express");
const router = express.Router();
const db = require("../db");

router.get("/", async (req, res) => {
  try {
    const tables = [
      "users",
      "accounts",
      "balance_updates",
      "incomes",
      "income_actuals",
      "expenses",
      "expense_actuals",
    ];

    const result = {};

    for (const table of tables) {
      const rows = await db.query(`SELECT * FROM ${table} ORDER BY id`);
      result[table] = rows.rows;
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;