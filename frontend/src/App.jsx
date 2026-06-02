import { useState } from "react";
import { Home, Wallet, CreditCard, TrendingUp, Upload, RefreshCw } from "lucide-react";
import Dashboard from "./pages/Dashboard";
import Accounts from "./pages/Accounts";
import Expenses from "./pages/Expenses";
import Income from "./pages/Income";
import Forecast from "./pages/Forecast";
import ImportCsv from "./pages/ImportCsv";
import Balances from "./pages/Balances";
import ScenarioCompare from "./pages/ScenarioCompare";
import Overrides from "./pages/Overrides";
import CalendarPage from "./pages/Calendar";

import Navbar from "./components/Navbar";
import BottomMenu from "./components/BottomMenu";

export default function App() {
  const [page, setPage] = useState("dashboard");

  return (
    <div className="app">
      <Navbar page={page} setPage={setPage} />

      <main className="main">
        {page === "dashboard" && <Dashboard />}
        {page === "accounts" && <Accounts />}
        {page === "expenses" && <Expenses />}
        {page === "income" && <Income />}
        {page === "scenarioCompare" && <ScenarioCompare />}
      {page === "forecast" && <Forecast />}
      {page === "balances" && <Balances />}
        {page === "import" && <ImportCsv />}
        {page === "overrides" && <Overrides />}
      {page === "calendar" && <CalendarPage />}
      </main>

      <BottomMenu
        page={page}
        setPage={setPage}
        items={[
  { id: "dashboard", label: "Home", icon: Home },
  { id: "accounts", label: "Accounts", icon: Wallet },
  { id: "expenses", label: "Expenses", icon: CreditCard },
  { id: "forecast", label: "Forecast", icon: TrendingUp },
  { id: "import", label: "Import", icon: Upload },
  { id: "balances", label: "Balances", icon: RefreshCw },
]}
      />
    </div>
  );
}