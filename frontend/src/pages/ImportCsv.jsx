import { useState } from "react";
import api from "../api";

function ImportBox({ title, endpoint, example }) {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  async function handleUpload(e) {
    e.preventDefault();

    if (!file) {
      setMessage("Please choose a CSV file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post(endpoint, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage(
        `${response.data.message}. Read: ${response.data.rowsRead}, Inserted: ${response.data.rowsInserted}, Skipped: ${response.data.rowsSkipped || 0}`
      );
    } catch (err) {
      console.error(err);
      setMessage("Import failed. Check the API terminal.");
    }
  }

  return (
    <div className="chartContainer">
      <h3>{title}</h3>

      <form onSubmit={handleUpload} className="form">
        <input
          type="file"
          accept=".csv"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <button type="submit">Upload</button>
      </form>

      {message && <p className="message">{message}</p>}

      <pre>{example}</pre>
    </div>
  );
}

export default function ImportCsv() {

  async function resetDemoData() {
  if (!confirm("This will wipe current data and reload the demo data. Continue?")) {
    return;
  }

  await api.post("/reset");
  alert("Demo data reset complete.");
}

  return (
    <div className="panel">
      <h2>CSV Import</h2>

      <button onClick={resetDemoData} className="dangerButton">
  Reset Demo Data
</button>

      <ImportBox
        title="Import Accounts"
        endpoint="/import/accounts"
        example={`name,account_type,date_created,interest_rate,opening_balance
Monzo Current,Current Account,2026-01-01,0,2500
Monzo Savings,Savings,2026-01-01,4.5,10000
Mortgage,Mortgage,2026-01-01,3.99,-188802.14`}
      />

      <ImportBox
        title="Import Income"
        endpoint="/import/income"
        example={`name,income_date,frequency,category,amount
Niki Salary,2026-01-01,Recurring,Salary,4060
Child Benefit,2026-01-01,Recurring,Benefit,179.80
Annual Bonus,2027-04-01,One Off,Bonus,54063`}
      />

      <ImportBox
        title="Import Expenses"
        endpoint="/import/expenses"
        example={`name,expense_date,frequency,importance,category,amount
Mortgage,2026-01-01,Recurring,Mandatory,Household,736.97
Council Tax,2026-01-01,Recurring,Mandatory,Household,190
Spotify,2026-01-01,Recurring,Optional,Subscription,5.99`}
      />

      <ImportBox
        title="Import Balance Updates"
        endpoint="/import/balances"
        example={`account_name,update_date,balance
Monzo Savings,2026-02-01,12000
Mortgage,2026-02-01,-188331.07
M&S Credit Card,2026-02-01,-8400`}
      />
    </div>
  );
}