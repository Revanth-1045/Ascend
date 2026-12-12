import { STATUS_STYLES } from '../utils/formatters';

export default function StatusBadge({ status }) {
  const style =
    STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  const label =
    status && typeof status === 'string'
      ? status.charAt(0).toUpperCase() + status.slice(1)
      : 'Unknown';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}
    >
      {label}
    </span>
  );
}
