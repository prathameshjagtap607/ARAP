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

export default function SummaryCard({
  title,
  value,
  badge,
  icon,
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
          "group relative overflow-hidden w-full text-left rounded-xl border border-slate-200 bg-white/80 backdrop-blur-sm p-6 shadow-card hover:shadow-card-hover hover:border-brand-300 hover:-translate-y-0.5 cursor-pointer transition-all duration-300 animate-fade-in-up",
      }
    : {
        className: "group relative overflow-hidden rounded-xl border border-slate-200 bg-white/80 backdrop-blur-sm p-6 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 animate-fade-in-up",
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
      <div
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-400 via-brand-600 to-brand-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        aria-hidden="true"
      />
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
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition-transform duration-300 group-hover:scale-110">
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
