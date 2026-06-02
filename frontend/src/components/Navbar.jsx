export default function Navbar({ page, setPage }) {
  const items = [
  ["dashboard", "Dashboard"],
  ["accounts", "Accounts"],
  ["expenses", "Expenses"],
  ["income", "Income"],
  ["forecast", "Forecast"],
  ["import", "Import CSV"],
  ["balances", "Balances"],
  ["scenarioCompare", "Scenarios"],
  ["overrides", "Overrides"],
  ["calendar", "Calendar"],
];

  return (
    <header className="navbar">
      <h1>Budget App</h1>

      <nav>
        {items.map(([id, label]) => (
          <button
            key={id}
            className={page === id ? "active" : ""}
            onClick={() => setPage(id)}
          >
            {label}
          </button>
        ))}
      </nav>
    </header>
  );
}