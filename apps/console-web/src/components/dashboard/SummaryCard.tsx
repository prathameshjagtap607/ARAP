import React from "react";
import { SummaryCardProps } from "@/lib/types/dashboard";

const badgeColorMap = {
  amber: "bg-amber-100 text-amber-900",
  green: "bg-green-100 text-green-900",
  red: "bg-red-100 text-red-900",
  blue: "bg-blue-100 text-blue-900",
};

const trendColorMap = {
  up: "text-green-600",
  down: "text-red-600",
  flat: "text-slate-600",
};

const trendIconMap = {
  up: "↑",
  down: "↓",
  flat: "→",
};

const accentIconColorMap = {
  indigo: "bg-indigo-100 text-indigo-600",
  sky: "bg-sky-100 text-sky-600",
  violet: "bg-violet-100 text-violet-600",
  emerald: "bg-emerald-100 text-emerald-600",
  amber: "bg-amber-100 text-amber-600",
};

const accentBarColorMap = {
  indigo: "bg-indigo-500",
  sky: "bg-sky-500",
  violet: "bg-violet-500",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
};

const accentCardBgMap = {
  indigo: "bg-gradient-to-br from-indigo-50/80 to-white",
  sky: "bg-gradient-to-br from-sky-50/80 to-white",
  violet: "bg-gradient-to-br from-violet-50/80 to-white",
  emerald: "bg-gradient-to-br from-emerald-50/80 to-white",
  amber: "bg-gradient-to-br from-amber-50/80 to-white",
};

export default function SummaryCard({
  title,
  value,
  badge,
  icon,
  accent = "indigo",
  trend,
  onClick,
  loading,
}: SummaryCardProps) {
  const Container = onClick ? "button" : "div";
  const containerProps = onClick
    ? {
        onClick,
        type: "button" as const,
        className:
          `relative overflow-hidden w-full text-left rounded-2xl border border-slate-200/70 ${accentCardBgMap[accent]} p-5 shadow-card hover:shadow-card-hover hover:border-brand-300 hover:-translate-y-1 cursor-pointer transition-all`,
      }
    : {
        className: `relative overflow-hidden rounded-2xl border border-slate-200/70 ${accentCardBgMap[accent]} p-5 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all`,
      };

  if (loading) {
    return (
      <div
        className="rounded-2xl border border-slate-200 bg-white p-6 animate-pulse"
        data-testid="loading-skeleton"
      >
        <div className="space-y-2">
          <div className="h-4 bg-slate-200 rounded w-32"></div>
          <div className="h-10 bg-slate-200 rounded w-20"></div>
          <div className="h-4 bg-slate-200 rounded w-24"></div>
        </div>
      </div>
    );
  }

  return (
    <Container {...containerProps}>
      <span className={`absolute inset-x-0 top-0 h-1 ${accentBarColorMap[accent]}`} />
      <div className="relative">
        {badge && (
          <div
            className={`absolute top-0 right-0 inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${badgeColorMap[badge.color]}`}
          >
            {badge.label}
          </div>
        )}

        <div className="flex items-center gap-3">
          {icon && (
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-lg shadow-sm ${accentIconColorMap[accent]}`}
            >
              {icon}
            </span>
          )}

          <div className="min-w-0">
            <div className="text-sm font-medium text-slate-500 truncate">{title}</div>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold tracking-tight text-slate-900">
                {value}
              </span>

              {trend && (
                <span className={`text-xs font-semibold inline-flex items-center gap-0.5 ${trendColorMap[trend.direction]}`}>
                  {trend.value >= 0 ? "+" : ""}
                  {trend.value} {trendIconMap[trend.direction]}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}
