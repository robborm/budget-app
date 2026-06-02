import { useEffect, useState } from "react";
import api from "../api";

function money(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Number(value || 0));
}

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: "",
    expense_date: "2026-01-01",
    end_date: "",
    frequency_type: "Monthly",
    frequency_interval: 1,
    importance: "Mandatory",
    category: "Household",
    amount: 0,
    payment_account_id: "",
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    loadExpenses();
    loadAccounts();
  }, []);

  function loadExpenses() {
    api.get("/expenses").then((res) => setExpenses(res.data));
  }

  function loadAccounts() {
    api.get("/accounts").then((res) => setAccounts(res.data));
  }

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (editingId) {
      await api.put(`/expenses/${editingId}`, form);
    } else {
      await api.post("/expenses", form);
    }

    setForm(emptyForm);
    setEditingId(null);
    loadExpenses();
  }

  function editExpense(item) {
    setEditingId(item.id);

    setForm({
      name: item.name,
      expense_date: item.expense_date?.slice(0, 10),
      end_date: item.end_date ? item.end_date.slice(0, 10) : "",
      frequency_type: item.frequency_type || item.frequency || "Monthly",
      frequency_interval: item.frequency_interval || 1,
      importance: item.importance,
      category: item.category,
      amount: item.amount,
      payment_account_id: item.payment_account_id || "",
    });
  }

  async function deleteExpense(id) {
    await api.delete(`/expenses/${id}`);
    loadExpenses();
  }

  return (
    <div className="panel">
      <h2>Expenses</h2>

      <form onSubmit={handleSubmit} className="form">
        <input
          name="name"
          placeholder="Expense Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          type="date"
          name="expense_date"
          value={form.expense_date}
          onChange={handleChange}
          required
        />

        <input
          type="date"
          name="end_date"
          value={form.end_date}
          onChange={handleChange}
        />

        <select
          name="frequency_type"
          value={form.frequency_type}
          onChange={handleChange}
        >
          <option>One Off</option>
          <option>Weekly</option>
          <option>Four Weekly</option>
          <option>Monthly</option>
          <option>Quarterly</option>
          <option>Yearly</option>
        </select>

        <select
          name="importance"
          value={form.importance}
          onChange={handleChange}
        >
          <option>Mandatory</option>
          <option>Optional</option>
          <option>Luxury</option>
        </select>

        <select
          name="category"
          value={form.category}
          onChange={handleChange}
        >
          <option>Household</option>
          <option>Utilities</option>
          <option>Food</option>
          <option>Transport</option>
          <option>Subscription</option>
          <option>Entertainment</option>
          <option>Leisure</option>
          <option>Insurance</option>
          <option>Health</option>
          <option>Education</option>
          <option>Holiday</option>
          <option>Other</option>
        </select>

        <select
          name="payment_account_id"
          value={form.payment_account_id}
          onChange={handleChange}
        >
          <option value="">No account selected</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          step="0.01"
          name="amount"
          value={form.amount}
          onChange={handleChange}
        />

        <button type="submit">
          {editingId ? "Update Expense" : "Add Expense"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm(emptyForm);
            }}
          >
            Cancel
          </button>
        )}
      </form>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Start</th>
            <th>End</th>
            <th>Frequency</th>
            <th>Importance</th>
            <th>Category</th>
            <th>Account</th>
            <th>Amount</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {expenses.map((item) => {
            const account = accounts.find(
              (a) => Number(a.id) === Number(item.payment_account_id)
            );

            return (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.expense_date?.slice(0, 10)}</td>
                <td>{item.end_date ? item.end_date.slice(0, 10) : "-"}</td>
                <td>{item.frequency_type || item.frequency}</td>
                <td>{item.importance}</td>
                <td>{item.category}</td>
                <td>{account ? account.name : "-"}</td>
                <td>{money(item.amount)}</td>
                <td>
                  <button onClick={() => editExpense(item)}>Edit</button>
                  <button onClick={() => deleteExpense(item.id)}>Delete</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}