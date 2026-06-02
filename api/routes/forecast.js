const express = require("express");
const router = express.Router();
const db = require("../db");

const USER_ID = 1;

function toDateOnly(date) {
  return date.toISOString().slice(0, 10);
}

function monthKey(date) {
  return date.toISOString().slice(0, 7);
}

function monthLabel(date) {
  return date.toLocaleDateString("en-GB", {
    month: "short",
    year: "2-digit",
  });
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
  const occurrences = [];

  let current = new Date(item[startField]);
  const endDate = item.end_date ? new Date(item.end_date) : null;

  const today = new Date();
  const forecastEnd = new Date(today);
  forecastEnd.setMonth(forecastEnd.getMonth() + monthsAhead);

  while (current <= forecastEnd) {
    if (endDate && current > endDate) break;

    occurrences.push({
      type,
      id: item.id,
      name: item.name,
      date: toDateOnly(current),
      month: monthKey(current),
      amount: Number(item.amount),
      account_id: item.payment_account_id,
      category: item.category,
      importance: item.importance || null,
    });

    const frequency = item.frequency_type || item.frequency || "Monthly";

    if (frequency === "One Off") break;

    current = addDate(current, frequency);
  }

  return occurrences;
}

router.get("/", async (req, res) => {
  const mode = req.query.mode || "normal";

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

  const incomesResult = await db.query(
    "SELECT * FROM incomes WHERE user_id=$1",
    [USER_ID]
  );

  const expensesResult = await db.query(
    "SELECT * FROM expenses WHERE user_id=$1",
    [USER_ID]
  );

  const incomeActuals = await db.query(`
    SELECT ia.*
    FROM income_actuals ia
    JOIN incomes i ON i.id = ia.income_id
    WHERE i.user_id=$1
  `, [USER_ID]);

  const expenseActuals = await db.query(`
    SELECT ea.*
    FROM expense_actuals ea
    JOIN expenses e ON e.id = ea.expense_id
    WHERE e.user_id=$1
  `, [USER_ID]);

  let incomeOccurrences = incomesResult.rows.flatMap((income) =>
    generateOccurrences(income, "income_date", "income")
  );

  let expenseOccurrences = expensesResult.rows.flatMap((expense) =>
    generateOccurrences(expense, "expense_date", "expense")
  );

  if (mode === "strict") {
    expenseOccurrences = expenseOccurrences.filter(
      (e) => e.importance !== "Luxury"
    );
  }

  if (mode === "mandatory") {
    expenseOccurrences = expenseOccurrences.filter(
      (e) => e.importance === "Mandatory"
    );
  }

  incomeOccurrences = incomeOccurrences.map((occ) => {
    const override = incomeActuals.rows.find(
      (a) =>
        Number(a.income_id) === Number(occ.id) &&
        toDateOnly(new Date(a.original_due_date)) === occ.date
    );

    return {
      ...occ,
      amount: override ? Number(override.actual_amount) : occ.amount,
      is_manual: Boolean(override),
    };
  });

  expenseOccurrences = expenseOccurrences.map((occ) => {
    const override = expenseActuals.rows.find(
      (a) =>
        Number(a.expense_id) === Number(occ.id) &&
        toDateOnly(new Date(a.original_due_date)) === occ.date
    );

    return {
      ...occ,
      amount: override ? Number(override.actual_amount) : occ.amount,
      is_manual: Boolean(override),
    };
  });

  const forecast = [];

  const accountBalances = {};
  accountsResult.rows.forEach((account) => {
    accountBalances[account.id] = Number(account.current_balance);
  });

  for (let i = 0; i < 12; i++) {
    const date = new Date();
    date.setMonth(date.getMonth() + i);

    const key = monthKey(date);

    const monthIncomeEvents = incomeOccurrences.filter((e) => e.month === key);
    const monthExpenseEvents = expenseOccurrences.filter((e) => e.month === key);

    const monthIncome = monthIncomeEvents.reduce(
      (sum, item) => sum + Number(item.amount),
      0
    );

    const monthExpenses = monthExpenseEvents.reduce(
      (sum, item) => sum + Number(item.amount),
      0
    );

    for (const item of monthIncomeEvents) {
      if (item.account_id && accountBalances[item.account_id] !== undefined) {
        accountBalances[item.account_id] += Number(item.amount);
      }
    }

    for (const item of monthExpenseEvents) {
      if (item.account_id && accountBalances[item.account_id] !== undefined) {
        accountBalances[item.account_id] -= Number(item.amount);
      }
    }

    const row = {
      month: monthLabel(date),
      mode,
      income: Number(monthIncome.toFixed(2)),
      expenses: Number(monthExpenses.toFixed(2)),
      surplus: Number((monthIncome - monthExpenses).toFixed(2)),
    };

    let cashAndSavings = 0;
    let consumerDebt = 0;
    let mortgageOutstanding = 0;

    accountsResult.rows.forEach((account) => {
      let balance = accountBalances[account.id];

      const monthlyInterestRate = Number(account.interest_rate || 0) / 100 / 12;

      if (["Current Account", "Savings"].includes(account.account_type)) {
        balance = balance * (1 + monthlyInterestRate);
      }

      accountBalances[account.id] = Number(balance.toFixed(2));

      row[account.name] = accountBalances[account.id];

      if (["Current Account", "Savings"].includes(account.account_type)) {
        cashAndSavings += accountBalances[account.id];
      }

      if (["Credit Card", "Loan"].includes(account.account_type)) {
        consumerDebt += Math.abs(accountBalances[account.id]);
      }

      if (account.account_type === "Mortgage") {
        mortgageOutstanding += Math.abs(accountBalances[account.id]);
      }
    });

    row.cashAndSavings = Number(cashAndSavings.toFixed(2));
    row.consumerDebt = Number(consumerDebt.toFixed(2));
    row.mortgageOutstanding = Number(mortgageOutstanding.toFixed(2));
    row.netPosition = Number((cashAndSavings - consumerDebt).toFixed(2));

    forecast.push(row);
  }

  res.json(forecast);
});

module.exports = router;