import React from "react";
import {
  BarChart,
  LineChart,
  PieChart,
  ComposedChart,
  Bar,
  Line,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { ChartCardProps } from "@/lib/types/dashboard";

const COLORS = [
  "#6366f1",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
];

export default function ChartCard({
  title,
  data,
  chartType,
  xKey,
  yKey,
  series,
  height = 300,
  loading,
}: ChartCardProps) {
  if (loading) {
    return (
      <div
        className="rounded-lg border border-slate-200 bg-white p-6 shadow-card animate-pulse"
        data-testid="chart-loading-skeleton"
      >
        <div className="space-y-4">
          <div className="h-6 bg-slate-200 rounded w-48"></div>
          <div className="h-64 bg-slate-100 rounded"></div>
        </div>
      </div>
    );
  }

  const renderChart = () => {
    const containerProps = {
      width: "100%",
      height,
      data,
    };

    switch (chartType) {
      case "bar":
        return (
          <ResponsiveContainer width="100%" height={height} data-testid="bar-chart">
            <BarChart data={data} barCategoryGap="30%">
              <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 6" />
              <XAxis
                dataKey={xKey}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
              />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} allowDecimals={false} />
              <Tooltip
                cursor={{ fill: "#6366f1", fillOpacity: 0.06 }}
                contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 10px -2px rgba(15,23,42,0.1)" }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              {series && series.length > 0 ? (
                series.map((s, index) => (
                  <Bar
                    key={s.key}
                    dataKey={s.key}
                    fill={s.fill || COLORS[index % COLORS.length]}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={48}
                  />
                ))
              ) : yKey ? (
                <Bar dataKey={yKey} fill={COLORS[0]} radius={[6, 6, 0, 0]} maxBarSize={48} />
              ) : null}
            </BarChart>
          </ResponsiveContainer>
        );

      case "line":
        return (
          <ResponsiveContainer width="100%" height={height} data-testid="line-chart">
            <LineChart data={data}>
              <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 6" />
              <XAxis dataKey={xKey} axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 10px -2px rgba(15,23,42,0.1)" }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              {series && series.length > 0 ? (
                series.map((s, index) => (
                  <Line
                    key={s.key}
                    type="monotone"
                    dataKey={s.key}
                    stroke={s.fill || COLORS[index % COLORS.length]}
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                ))
              ) : yKey ? (
                <Line type="monotone" dataKey={yKey} stroke={COLORS[0]} strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              ) : null}
            </LineChart>
          </ResponsiveContainer>
        );

      case "pie":
        return (
          <ResponsiveContainer width="100%" height={height} data-testid="pie-chart">
            <PieChart data={data}>
              <Pie
                dataKey={yKey || "value"}
                nameKey={xKey}
                cx="50%"
                cy="50%"
                innerRadius="55%"
                outerRadius="80%"
                paddingAngle={2}
                label
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 10px -2px rgba(15,23,42,0.1)" }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        );

      case "composed":
        return (
          <ResponsiveContainer width="100%" height={height} data-testid="composed-chart">
            <ComposedChart data={data}>
              <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 6" />
              <XAxis dataKey={xKey} axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", boxShadow: "0 4px 10px -2px rgba(15,23,42,0.1)" }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              {series && series.length > 0 ? (
                series.map((s, index) => {
                  const colorToUse = s.fill || COLORS[index % COLORS.length];
                  if (index === 0) {
                    return (
                      <Bar key={s.key} dataKey={s.key} fill={colorToUse} radius={[6, 6, 0, 0]} maxBarSize={48} />
                    );
                  }
                  return (
                    <Line
                      key={s.key}
                      type="monotone"
                      dataKey={s.key}
                      stroke={colorToUse}
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                  );
                })
              ) : yKey ? (
                <Bar dataKey={yKey} fill={COLORS[0]} radius={[6, 6, 0, 0]} maxBarSize={48} />
              ) : null}
            </ComposedChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 animate-fade-in-up">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">{title}</h3>
      {renderChart()}
    </div>
  );
}
