const express = require("express");
const router = express.Router();
const multer = require("multer");
const csv = require("csv-parser");
const fs = require("fs");
const db = require("../db");

const upload = multer({ dest: "uploads/" });
const USER_ID = 1;

function importRows(filePath) {
  return new Promise((resolve, reject) => {
    const rows = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => rows.push(row))
      .on("end", () => resolve(rows))
      .on("error", reject);
  });
}

router.post("/accounts", upload.single("file"), async (req, res) => {
  try {
    const rows = await importRows(req.file.path);
    let inserted = 0;

    for (const row of rows) {
      const result = await db.query(
        `INSERT INTO accounts
        (user_id, name, account_type, date_created, interest_rate, opening_balance)
        VALUES ($1,$2,$3,$4,$5,$6)
        RETURNING id`,
        [
          USER_ID,
          row.name,
          row.account_type,
          row.date_created,
          row.interest_rate || 0,
          row.opening_balance || 0,
        ]
      );

      await db.query(
        `INSERT INTO balance_updates
        (account_id, update_date, balance)
        VALUES ($1,$2,$3)`,
        [result.rows[0].id, row.date_created, row.opening_balance || 0]
      );

      inserted++;
    }

    fs.unlinkSync(req.file.path);
    res.json({ message: "Accounts import complete", rowsRead: rows.length, rowsInserted: inserted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/income", upload.single("file"), async (req, res) => {
  try {
    const rows = await importRows(req.file.path);
    let inserted = 0;

    for (const row of rows) {
      await db.query(
        `INSERT INTO incomes
        (user_id, name, income_date, frequency, category, amount)
        VALUES ($1,$2,$3,$4,$5,$6)`,
        [USER_ID, row.name, row.income_date, row.frequency, row.category, row.amount]
      );

      inserted++;
    }

    fs.unlinkSync(req.file.path);
    res.json({ message: "Income import complete", rowsRead: rows.length, rowsInserted: inserted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/expenses", upload.single("file"), async (req, res) => {
  try {
    const rows = await importRows(req.file.path);
    let inserted = 0;

    for (const row of rows) {
      await db.query(
        `INSERT INTO expenses
        (user_id, name, expense_date, frequency, importance, category, amount)
        VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [
          USER_ID,
          row.name,
          row.expense_date,
          row.frequency,
          row.importance,
          row.category,
          row.amount,
        ]
      );

      inserted++;
    }

    fs.unlinkSync(req.file.path);
    res.json({ message: "Expenses import complete", rowsRead: rows.length, rowsInserted: inserted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/balances", upload.single("file"), async (req, res) => {
  try {
    const rows = await importRows(req.file.path);
    let inserted = 0;
    let skipped = 0;

    for (const row of rows) {
      const account = await db.query(
        "SELECT id FROM accounts WHERE name=$1 AND user_id=$2 LIMIT 1",
        [row.account_name, USER_ID]
      );

      if (account.rows.length === 0) {
        skipped++;
        continue;
      }

      await db.query(
        `INSERT INTO balance_updates
        (account_id, update_date, balance)
        VALUES ($1,$2,$3)`,
        [account.rows[0].id, row.update_date, row.balance]
      );

      inserted++;
    }

    fs.unlinkSync(req.file.path);
    res.json({
      message: "Balance updates import complete",
      rowsRead: rows.length,
      rowsInserted: inserted,
      rowsSkipped: skipped,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;