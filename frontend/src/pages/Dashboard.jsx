import { useEffect, useState } from "react";
import api from "../api";
import DashboardCard from "../components/DashboardCard";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

function money(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/dashboard").then((res) => setData(res.data));
  }, []);

  if (!data) return <h2>Loading...</h2>;

  const chartData = [
    { name: "Cash & Savings", value: data.cashAndSavings },
    { name: "Consumer Debt", value: data.consumerDebt },
    { name: "Mortgage", value: data.mortgageOutstanding },
    { name: "Net Position", value: data.netPosition },
  ];

  return (
    <>
      <div className="cards">
        <DashboardCard title="Monthly Income" value={money(data.income)} />
        <DashboardCard title="Monthly Expenses" value={money(data.expenses)} />
        <DashboardCard title="Monthly Surplus" value={money(data.surplus)} />
        <DashboardCard title="Cash & Savings" value={money(data.cashAndSavings)} />
        <DashboardCard title="Consumer Debt" value={money(data.consumerDebt)} />
        <DashboardCard title="Mortgage Outstanding" value={money(data.mortgageOutstanding)} />
        <DashboardCard title="Net Position" value={money(data.netPosition)} />
      </div>

      <div className="chartContainer">
        <h2>Financial Overview</h2>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <XAxis dataKey="name" />
            <YAxis
              tickFormatter={(value) =>
                new Intl.NumberFormat("en-GB", {
                  notation: "compact",
                }).format(value)
              }
            />
            <Tooltip formatter={(value) => money(value)} />
            <Bar dataKey="value" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}