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

export default function ScenarioCompare() {
  const [data, setData] = useState([]);

  useEffect(() => {
    async function loadScenarios() {
      const normal = await api.get("/forecast?mode=normal");
      const strict = await api.get("/forecast?mode=strict");
      const mandatory = await api.get("/forecast?mode=mandatory");

      const combined = normal.data.map((row, index) => ({
        month: row.month,
        normal: normal.data[index].netWorth,
        strict: strict.data[index].netWorth,
        mandatory: mandatory.data[index].netWorth,
      }));

      setData(combined);
    }

    loadScenarios();
  }, []);

  return (
    <div className="panel">
      <h2>Scenario Comparison</h2>

      <ResponsiveContainer width="100%" height={420}>
        <LineChart data={data}>
          <XAxis dataKey="month" />
          <YAxis
            tickFormatter={(value) =>
              new Intl.NumberFormat("en-GB", {
                notation: "compact",
              }).format(value)
            }
          />
          <Tooltip formatter={(value) => money(value)} />
          <Legend />

          <Line type="monotone" dataKey="normal" strokeWidth={3} dot={false} />
          <Line type="monotone" dataKey="strict" strokeWidth={3} dot={false} />
          <Line type="monotone" dataKey="mandatory" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}