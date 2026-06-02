import { useEffect, useState } from "react";
import api from "../api";

function money(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Number(value || 0));
}

export default function Income() {
  const [income, setIncome] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: "",
    income_date: "2026-01-01",
    end_date: "",
    frequency_type: "Monthly",
    frequency_interval: 1,
    category: "Salary",
    amount: 0,
    payment_account_id: "",
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    loadIncome();
    loadAccounts();
  }, []);

  function loadIncome() {
    api.get("/incomes").then((res) => setIncome(res.data));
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
      await api.put(`/incomes/${editingId}`, form);
    } else {
      await api.post("/incomes", form);
    }

    setForm(emptyForm);
    setEditingId(null);
    loadIncome();
  }

  function editIncome(item) {
    setEditingId(item.id);

    setForm({
      name: item.name,
      income_date: item.income_date?.slice(0, 10),
      end_date: item.end_date ? item.end_date.slice(0, 10) : "",
      frequency_type: item.frequency_type || item.frequency || "Monthly",
      frequency_interval: item.frequency_interval || 1,
      category: item.category,
      amount: item.amount,
      payment_account_id: item.payment_account_id || "",
    });
  }

  async function deleteIncome(id) {
    await api.delete(`/incomes/${id}`);
    loadIncome();
  }

  return (
    <div className="panel">
      <h2>Income</h2>

      <form onSubmit={handleSubmit} className="form">
        <input
          name="name"
          placeholder="Income Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          type="date"
          name="income_date"
          value={form.income_date}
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
          name="category"
          value={form.category}
          onChange={handleChange}
        >
          <option>Salary</option>
          <option>Bonus</option>
          <option>Benefit</option>
          <option>Interest</option>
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
          {editingId ? "Update Income" : "Add Income"}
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
            <th>Start Date</th>
            <th>End Date</th>
            <th>Frequency</th>
            <th>Category</th>
            <th>Account</th>
            <th>Amount</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {income.map((item) => {
            const account = accounts.find(
              (a) => Number(a.id) === Number(item.payment_account_id)
            );

            return (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.income_date?.slice(0, 10)}</td>
                <td>{item.end_date ? item.end_date.slice(0, 10) : "-"}</td>
                <td>{item.frequency_type || item.frequency}</td>
                <td>{item.category}</td>
                <td>{account ? account.name : "-"}</td>
                <td>{money(item.amount)}</td>

                <td>
                  <button onClick={() => editIncome(item)}>Edit</button>
                  <button onClick={() => deleteIncome(item.id)}>Delete</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}