import { useEffect, useState } from "react";
import api from "../api";

function money(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Number(value || 0));
}

export default function Overrides() {
  const [type, setType] = useState("expense");
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [occurrences, setOccurrences] = useState([]);
  const [selectedOccurrence, setSelectedOccurrence] = useState("");
  const [actualAmount, setActualAmount] = useState("");
  const [overrides, setOverrides] = useState([]);

  useEffect(() => {
    loadItems(type);
    loadOverrides();
  }, [type]);

  async function loadItems(selectedType) {
    const endpoint = selectedType === "income" ? "/incomes" : "/expenses";
    const res = await api.get(endpoint);

    setItems(res.data);
    setSelectedId("");
    setOccurrences([]);
    setSelectedOccurrence("");
    setActualAmount("");
  }

  async function loadOccurrences(id) {
    if (!id) return;

    const res = await api.get(`/overrides/${type}/${id}/occurrences`);
    setOccurrences(res.data);
    setSelectedOccurrence("");
    setActualAmount("");
  }

  async function loadOverrides() {
    const res = await api.get("/overrides");
    setOverrides(res.data);
  }

  function handleItemChange(e) {
    const id = e.target.value;
    setSelectedId(id);
    loadOccurrences(id);
  }

  function handleOccurrenceChange(e) {
    const dueDate = e.target.value;
    setSelectedOccurrence(dueDate);

    const occurrence = occurrences.find((o) => o.due_date === dueDate);
    if (occurrence) {
      setActualAmount(occurrence.forecast_amount);
    }
  }

  async function saveOverride(e) {
    e.preventDefault();

    if (!selectedId || !selectedOccurrence || actualAmount === "") {
      alert("Select an item, occurrence and amount.");
      return;
    }

    if (type === "income") {
      await api.post("/overrides/income", {
        income_id: selectedId,
        original_due_date: selectedOccurrence,
        actual_amount: actualAmount,
      });
    } else {
      await api.post("/overrides/expense", {
        expense_id: selectedId,
        original_due_date: selectedOccurrence,
        actual_amount: actualAmount,
      });
    }

    setActualAmount("");
    setSelectedOccurrence("");
    loadOverrides();
  }

  return (
    <div className="panel">
      <h2>Manual Overrides</h2>

      <p>
        Select a recurring item, choose one of its generated due dates, then enter
        the actual amount for that occurrence.
      </p>

      <form onSubmit={saveOverride} className="form">
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>

        <select value={selectedId} onChange={handleItemChange}>
          <option value="">Select item</option>
          {items.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} - {money(item.amount)}
            </option>
          ))}
        </select>

        <select value={selectedOccurrence} onChange={handleOccurrenceChange}>
          <option value="">Select occurrence</option>
          {occurrences.map((occ) => (
            <option key={occ.due_date} value={occ.due_date}>
              {occ.due_date} - Forecast {money(occ.forecast_amount)}
            </option>
          ))}
        </select>

        <input
          type="number"
          step="0.01"
          value={actualAmount}
          onChange={(e) => setActualAmount(e.target.value)}
          placeholder="Actual amount"
        />

        <button type="submit">Save Override</button>
      </form>

      <h3>Saved Overrides</h3>

      <table>
        <thead>
          <tr>
            <th>Type</th>
            <th>Item</th>
            <th>Due Date</th>
            <th>Forecast</th>
            <th>Actual</th>
            <th>Difference</th>
          </tr>
        </thead>

        <tbody>
          {overrides.map((item) => {
            const diff = Number(item.actual_amount) - Number(item.forecast_amount);

            return (
              <tr key={`${item.type}-${item.id}`}>
                <td>{item.type}</td>
                <td>{item.name}</td>
                <td>{item.original_due_date?.slice(0, 10)}</td>
                <td>{money(item.forecast_amount)}</td>
                <td>{money(item.actual_amount)}</td>
                <td>{money(diff)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}