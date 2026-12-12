import { useEffect, useState } from 'react';
import { CalendarClock, ExternalLink } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { formatDateTime } from '../../utils/formatters';

export default function InterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/interviews')
      .then((res) => setInterviews(res.data.interviews || []))
      .finally(() => setLoading(false));
  }, []);

  const updateInterviewStatus = async (id, status) => {
    const res = await api.put(`/interviews/${id}`, { status });
    setInterviews((prev) =>
      prev.map((iv) => (iv._id === id ? { ...iv, status: res.data.interview.status } : iv))
    );
  };

  if (loading) return <LoadingSpinner label="Loading interview schedule..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Interview Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Track and manage scheduled candidate interviews
        </p>
      </div>

      {interviews.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No interviews scheduled"
          description="Schedule interviews directly from the Applicants page."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Candidate</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Date & Mode</th>
                  <th className="px-5 py-3.5">Meeting Link</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {interviews.map((iv) => (
                  <tr key={iv._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{iv.student?.name}</p>
                      <p className="text-xs text-slate-500">{iv.student?.email}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-700">{iv.job?.title}</td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-900">{formatDateTime(iv.date)}</p>
                      <p className="text-xs text-slate-500">
                        {iv.mode} • {iv.durationMinutes} mins
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      {iv.meetingLink ? (
                        <a
                          href={iv.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:underline"
                        >
                          Open Link <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">
                          {iv.location || '—'}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={iv.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <select
                        value={iv.status}
                        onChange={(e) => updateInterviewStatus(iv._id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Rescheduled">Rescheduled</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
