const express = require("express");
const router = express.Router();
const db = require("../db");

const USER_ID = 1;

function dateOnly(value) {
  if (!value) return "";

  if (value instanceof Date) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const day = String(value.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  return String(value).slice(0, 10);
}

function addDate(date, frequencyType) {
  const next = new Date(date);

  if (frequencyType === "Weekly") {
    next.setDate(next.getDate() + 7);
  } else if (frequencyType === "Four Weekly") {
    next.setDate(next.getDate() + 28);
  } else if (frequencyType === "Quarterly") {
    next.setMonth(next.getMonth() + 3);
  } else if (frequencyType === "Yearly") {
    next.setFullYear(next.getFullYear() + 1);
  } else {
    next.setMonth(next.getMonth() + 1);
  }

  return next;
}

function generateOccurrences(item, startField, type, monthsAhead = 12) {
  const results = [];

  let current = new Date(`${dateOnly(item[startField])}T12:00:00`);
  const endDate = item.end_date
    ? new Date(`${dateOnly(item.end_date)}T12:00:00`)
    : null;

  const today = new Date();
  const forecastEnd = new Date(today);
  forecastEnd.setMonth(forecastEnd.getMonth() + monthsAhead);

  while (current <= forecastEnd) {
    if (endDate && current > endDate) break;

    results.push({
      type,
      source_id: item.id,
      name: item.name,
      date: dateOnly(current),
      forecast_amount: Number(item.amount),
      amount: Number(item.amount),
      category: item.category,
      importance: item.importance || null,
      account_id: item.payment_account_id,
      is_manual: false,
    });

    const frequency = item.frequency_type || item.frequency || "Monthly";

    if (frequency === "One Off") break;

    current = addDate(current, frequency);
  }

  return results;
}

router.get("/", async (req, res) => {
  try {
    const incomes = await db.query(
      `
      SELECT 
        id,
        user_id,
        name,
        income_date::text AS income_date,
        end_date::text AS end_date,
        frequency,
        frequency_type,
        frequency_interval,
        category,
        amount,
        payment_account_id
      FROM incomes
      WHERE user_id=$1
      `,
      [USER_ID]
    );

    const expenses = await db.query(
      `
      SELECT 
        id,
        user_id,
        name,
        expense_date::text AS expense_date,
        end_date::text AS end_date,
        frequency,
        frequency_type,
        frequency_interval,
        importance,
        category,
        amount,
        payment_account_id
      FROM expenses
      WHERE user_id=$1
      `,
      [USER_ID]
    );

    const incomeActuals = await db.query(
      `
      SELECT 
        ia.id,
        ia.income_id,
        ia.original_due_date::text AS original_due_date,
        ia.actual_month::text AS actual_month,
        ia.actual_amount
      FROM income_actuals ia
      JOIN incomes i ON i.id = ia.income_id
      WHERE i.user_id=$1
      `,
      [USER_ID]
    );

    const expenseActuals = await db.query(
      `
      SELECT 
        ea.id,
        ea.expense_id,
        ea.original_due_date::text AS original_due_date,
        ea.actual_month::text AS actual_month,
        ea.actual_amount
      FROM expense_actuals ea
      JOIN expenses e ON e.id = ea.expense_id
      WHERE e.user_id=$1
      `,
      [USER_ID]
    );

    let events = [
      ...incomes.rows.flatMap((item) =>
        generateOccurrences(item, "income_date", "income")
      ),
      ...expenses.rows.flatMap((item) =>
        generateOccurrences(item, "expense_date", "expense")
      ),
    ];

    events = events.map((event) => {
      if (event.type === "income") {
        const override = incomeActuals.rows.find(
          (actual) =>
            Number(actual.income_id) === Number(event.source_id) &&
            dateOnly(actual.original_due_date) === event.date
        );

        if (override) {
          return {
            ...event,
            amount: Number(override.actual_amount),
            is_manual: true,
            override_id: override.id,
          };
        }
      }

      if (event.type === "expense") {
        const override = expenseActuals.rows.find(
          (actual) =>
            Number(actual.expense_id) === Number(event.source_id) &&
            dateOnly(actual.original_due_date) === event.date
        );

        if (override) {
          return {
            ...event,
            amount: Number(override.actual_amount),
            is_manual: true,
            override_id: override.id,
          };
        }
      }

      return event;
    });

    events.sort((a, b) => new Date(a.date) - new Date(b.date));

    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;