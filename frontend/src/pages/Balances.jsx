import { useEffect, useState } from "react";
import api from "../api";

function money(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Number(value || 0));
}

export default function Balances() {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState("");
  const [balances, setBalances] = useState([]);

  const [form, setForm] = useState({
    update_date: new Date().toISOString().slice(0, 10),
    balance: 0,
  });

  useEffect(() => {
    loadAccounts();
  }, []);

  async function loadAccounts() {
    const res = await api.get("/accounts");
    setAccounts(res.data);

    if (res.data.length > 0) {
      setSelectedAccount(res.data[0].id);
      loadBalances(res.data[0].id);
    }
  }

  async function loadBalances(accountId) {
    const res = await api.get(`/accounts/${accountId}/balances`);
    setBalances(res.data);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    await api.post(`/accounts/${selectedAccount}/balance`, form);

    setForm({
      update_date: new Date().toISOString().slice(0, 10),
      balance: 0,
    });

    loadBalances(selectedAccount);
    loadAccounts();
  }

  function handleAccountChange(e) {
    setSelectedAccount(e.target.value);
    loadBalances(e.target.value);
  }

  return (
    <div className="panel">
      <h2>Balance Updates</h2>

      <form onSubmit={handleSubmit} className="form">
        <select value={selectedAccount} onChange={handleAccountChange}>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={form.update_date}
          onChange={(e) =>
            setForm({ ...form, update_date: e.target.value })
          }
        />

        <input
          type="number"
          step="0.01"
          value={form.balance}
          onChange={(e) =>
            setForm({ ...form, balance: e.target.value })
          }
        />

        <button type="submit">Add Balance Update</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Balance</th>
          </tr>
        </thead>

        <tbody>
          {balances.map((item) => (
            <tr key={item.id}>
              <td>{item.update_date?.slice(0, 10)}</td>
              <td>{money(item.balance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}