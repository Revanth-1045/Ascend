export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'navy' }) {
  const accentMap = {
    navy: 'bg-navy-50 text-navy-700 ring-1 ring-navy-200/70',
    blue: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/70',
    emerald: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70',
    amber: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70',
    indigo: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200/80',
    rose: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/70',
  };

  const iconStyle = accentMap[accent] || accentMap.navy;

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tabular-nums tracking-tight text-slate-900">
            {value}
          </p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
