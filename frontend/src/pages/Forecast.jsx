import { useEffect, useState } from "react";
import api from "../api";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

function money(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(Number(value || 0));
}

function colourFromName(name) {
  let hash = 0;

  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 70%, 45%)`;
}

function ChartBox({ title, data, lines }) {
  return (
    <div className="chartContainer">
      <h3>{title}</h3>

      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data}>
          <XAxis dataKey="month" />

          <YAxis
            domain={["auto", "auto"]}
            tickFormatter={(value) =>
              new Intl.NumberFormat("en-GB", {
                notation: "compact",
                compactDisplay: "short",
              }).format(value)
            }
          />

          <Tooltip formatter={(value) => money(value)} />
          <Legend />

          {lines.map((line) => (
            <Line
              key={line}
              type="monotone"
              dataKey={line}
              stroke={colourFromName(line)}
              strokeWidth={3}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function Forecast() {
  const [forecast, setForecast] = useState([]);
  const [mode, setMode] = useState("normal");

  useEffect(() => {
    api.get(`/forecast?mode=${mode}`).then((res) => {
      setForecast(res.data);
    });
  }, [mode]);

  if (!forecast.length) return <h2>Loading...</h2>;

  const allKeys = Object.keys(forecast[0]);

  const excludedKeys = [
    "month",
    "mode",
    "income",
    "expenses",
    "surplus",
    "cashAndSavings",
    "consumerDebt",
    "mortgageOutstanding",
    "netPosition",
  ];

  const accountKeys = allKeys.filter((key) => !excludedKeys.includes(key));

  const cashLines = accountKeys.filter((key) =>
    ["Current Account", "Savings Account"].includes(key)
  );

  const debtLines = accountKeys.filter((key) =>
    ["M&S Credit Card", "Tesco Credit Card"].includes(key)
  );

  const mortgageLines = accountKeys.filter((key) =>
    ["Mortgage"].includes(key)
  );

  return (
    <div className="panel">
      <h2>12 Month Forecast</h2>

      <div className="scenarioButtons">
        <button
          className={mode === "normal" ? "activeScenario" : ""}
          onClick={() => setMode("normal")}
        >
          Normal
        </button>

        <button
          className={mode === "strict" ? "activeScenario" : ""}
          onClick={() => setMode("strict")}
        >
          Strict
        </button>

        <button
          className={mode === "mandatory" ? "activeScenario" : ""}
          onClick={() => setMode("mandatory")}
        >
          Mandatory Only
        </button>
      </div>

      <div className="cards">
        <div className="card">
          <h3>Monthly Income</h3>
          <p>{money(forecast[0].income)}</p>
        </div>

        <div className="card">
          <h3>Monthly Expenses</h3>
          <p>{money(forecast[0].expenses)}</p>
        </div>

        <div className="card">
          <h3>Monthly Surplus</h3>
          <p>{money(forecast[0].surplus)}</p>
        </div>

        <div className="card">
          <h3>Projected Cash & Savings</h3>
          <p>{money(forecast[11].cashAndSavings)}</p>
        </div>

        <div className="card">
          <h3>Projected Consumer Debt</h3>
          <p>{money(forecast[11].consumerDebt)}</p>
        </div>

        <div className="card">
          <h3>Projected Mortgage</h3>
          <p>{money(forecast[11].mortgageOutstanding)}</p>
        </div>

        <div className="card">
          <h3>Projected Net Position</h3>
          <p>{money(forecast[11].netPosition)}</p>
        </div>
      </div>

      {cashLines.length > 0 && (
        <ChartBox
          title="Cash and Savings Forecast"
          data={forecast}
          lines={cashLines}
        />
      )}

      {debtLines.length > 0 && (
        <ChartBox
          title="Consumer Debt Forecast"
          data={forecast}
          lines={debtLines}
        />
      )}

      {mortgageLines.length > 0 && (
        <ChartBox
          title="Mortgage Forecast"
          data={forecast}
          lines={mortgageLines}
        />
      )}

      <ChartBox
        title="Cash vs Consumer Debt vs Net Position"
        data={forecast}
        lines={["cashAndSavings", "consumerDebt", "netPosition"]}
      />

      <ChartBox
        title="Mortgage Outstanding"
        data={forecast}
        lines={["mortgageOutstanding"]}
      />
    </div>
  );
}