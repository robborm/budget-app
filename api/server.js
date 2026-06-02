const express = require("express");
const cors = require("cors");

const accountsRoutes = require("./routes/accounts");
const expensesRoutes = require("./routes/expenses");
const incomesRoutes = require("./routes/incomes");
const dashboardRoutes = require("./routes/dashboard");
const forecastRoutes = require("./routes/forecast");
const importCsvRoutes = require("./routes/importCsv");
const resetRoutes = require("./routes/reset");
const overridesRoutes = require("./routes/overrides");
const calendarRoutes = require("./routes/calendar");
const debugDatabaseRoutes = require("./routes/debugDatabase");
const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Budget API running");
});

app.get("/api/test", (req, res) => {
  res.json({ message: "API test working" });
});

app.use("/api/accounts", accountsRoutes);
app.use("/api/expenses", expensesRoutes);
app.use("/api/incomes", incomesRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/forecast", forecastRoutes);
app.use("/api/import", importCsvRoutes);
app.use("/api/reset", resetRoutes);
app.use("/api/overrides", overridesRoutes);
app.use("/api/calendar", calendarRoutes);
app.use("/api/debug-database", debugDatabaseRoutes);

const PORT = 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`API running on http://localhost:${PORT}`);
});