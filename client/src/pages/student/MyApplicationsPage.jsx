import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import { formatDate, resolveFileUrl } from '../../utils/formatters';

const STATUS_FILTERS = [
  'all',
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
];

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/applications/my?status=${encodeURIComponent(statusFilter)}&page=${page}&limit=8`)
      .then((res) => {
        setApplications(res.data.applications || []);
        setPagination(res.data.pagination);
      })
      .finally(() => setLoading(false));
  }, [statusFilter, page]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Applications</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track real-time status updates across all your submitted applications
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-navy-700"
        >
          {STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>
              {s === 'all' ? 'All Statuses' : s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your applications..." />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No applications found"
          description="You haven't applied to any jobs matching this filter yet."
          action={
            <Link
              to="/student/jobs"
              className="rounded-lg bg-navy-800 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-900"
            >
              Browse Open Jobs
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Role & Company</th>
                  <th className="px-5 py-3.5">Location & Package</th>
                  <th className="px-5 py-3.5">Applied On</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Resume</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <Link
                        to={`/student/jobs/${app.job?._id}`}
                        className="font-semibold text-slate-900 hover:text-navy-700"
                      >
                        {app.job?.title || 'Job Removed'}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {app.job?.company?.name} • {app.job?.jobType}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      <p>{app.job?.location}</p>
                      <p className="text-xs font-medium text-slate-800">{app.job?.salary}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(app.appliedAt)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-5 py-4">
                      <a
                        href={resolveFileUrl(app.resume?.url)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-navy-700 hover:underline"
                      >
                        {app.resume?.originalName || 'View Resume'}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  );
}
