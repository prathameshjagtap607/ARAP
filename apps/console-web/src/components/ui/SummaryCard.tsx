interface SummaryCardProps {
  label: string;
  value: string | number;
  delta?: string;
}

export function SummaryCard({ label, value, delta }: SummaryCardProps) {
  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-xl border border-slate-200 p-4 space-y-1.5 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 animate-fade-in-up">
      <p className="text-xs font-medium text-slate-500 tracking-wide uppercase">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      {delta && (
        <p
          className={`text-xs font-semibold inline-flex items-center gap-1 ${
            delta.startsWith("-") ? "text-red-500" : "text-emerald-600"
          }`}
        >
          <span>{delta.startsWith("-") ? "↓" : "↑"}</span>
          {delta}
        </p>
      )}
    </div>
  );
}
