import type { ReactNode } from "react";

interface ChartCardProps {
  title: string;
  children: ReactNode;
}

export function ChartCard({ title, children }: ChartCardProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-card hover:shadow-card-hover transition-shadow duration-200">
      <p className="text-sm font-semibold text-slate-800">{title}</p>
      <div className="w-full">{children}</div>
    </div>
  );
}
