import { useEffect, useState } from "react";
import api from "../api";

function money(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Number(value || 0));
}

export default function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: "",
    account_type: "Current Account",
    date_created: "2026-01-01",
    interest_rate: 0,
    opening_balance: 0,
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    loadAccounts();
  }, []);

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
      await api.put(`/accounts/${editingId}`, form);
    } else {
      await api.post("/accounts", form);
    }

    setForm(emptyForm);
    setEditingId(null);
    loadAccounts();
  }

  function editAccount(account) {
    setEditingId(account.id);
    setForm({
      name: account.name,
      account_type: account.account_type,
      date_created: account.date_created?.slice(0, 10),
      interest_rate: account.interest_rate,
      opening_balance: account.opening_balance,
    });
  }

  async function deleteAccount(id) {
    await api.delete(`/accounts/${id}`);
    loadAccounts();
  }

  async function updateBalance(account) {
    const newBalance = prompt("Enter new balance:");

    if (newBalance === null || newBalance === "") return;

    await api.post(`/accounts/${account.id}/balance`, {
      update_date: new Date().toISOString().slice(0, 10),
      balance: newBalance,
    });

    loadAccounts();
  }

  return (
    <div className="panel">
      <h2>Accounts</h2>

      <form onSubmit={handleSubmit} className="form">
        <input
          name="name"
          placeholder="Account name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <select
          name="account_type"
          value={form.account_type}
          onChange={handleChange}
        >
          <option>Current Account</option>
          <option>Savings</option>
          <option>Credit Card</option>
          <option>Loan</option>
          <option>Mortgage</option>
        </select>

        <input
          type="date"
          name="date_created"
          value={form.date_created}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          step="0.001"
          name="interest_rate"
          placeholder="Interest rate"
          value={form.interest_rate}
          onChange={handleChange}
        />

        <input
          type="number"
          step="0.01"
          name="opening_balance"
          placeholder="Opening balance"
          value={form.opening_balance}
          onChange={handleChange}
        />

        <button type="submit">
          {editingId ? "Update Account" : "Add Account"}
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
            <th>Type</th>
            <th>Interest</th>
            <th>Opening Balance</th>
            <th>Current Balance</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {accounts.map((account) => (
            <tr key={account.id}>
              <td>{account.name}</td>
              <td>{account.account_type}</td>
              <td>{account.interest_rate}%</td>
              <td>{money(account.opening_balance)}</td>
              <td>{money(account.current_balance)}</td>
              <td>
                <button onClick={() => editAccount(account)}>Edit</button>
                <button onClick={() => updateBalance(account)}>Balance</button>
                <button onClick={() => deleteAccount(account.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}