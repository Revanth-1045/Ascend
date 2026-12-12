import { useEffect, useState, useCallback } from 'react';
import { Building2, Search } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';

export default function ManageRecruitersPage() {
  const [recruiters, setRecruiters] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const loadRecruiters = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        role: 'recruiter',
        accountStatus: statusFilter,
        search,
        page,
        limit: 12,
      });
      const res = await api.get(`/admin/users?${params.toString()}`);
      setRecruiters(res.data.users || []);
      setPagination(res.data.pagination);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    loadRecruiters();
  }, [loadRecruiters]);

  const updateStatus = async (id, accountStatus) => {
    await api.patch(`/admin/users/${id}/status`, { accountStatus });
    setRecruiters((prev) =>
      prev.map((r) => (r._id === id ? { ...r, accountStatus } : r))
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manage Recruiters</h1>
        <p className="mt-1 text-sm text-slate-500">
          Approve pending recruiter registrations, verify companies, and control access
        </p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search recruiter name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm outline-none focus:border-navy-700"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending Approval</option>
          <option value="active">Active</option>
          <option value="rejected">Rejected</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading recruiters..." />
      ) : recruiters.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No recruiters found"
          description="No recruiter accounts match this filter."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Recruiter</th>
                  <th className="px-5 py-3.5">Company</th>
                  <th className="px-5 py-3.5">Industry & Location</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {recruiters.map((rec) => (
                  <tr key={rec._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{rec.name}</p>
                      <p className="text-xs text-slate-500">{rec.email}</p>
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {rec.company?.name || '—'}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <p>{rec.company?.industry || '—'}</p>
                      <p>{rec.company?.location || '—'}</p>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={rec.accountStatus} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {rec.accountStatus === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => updateStatus(rec._id, 'active')}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => updateStatus(rec._id, 'rejected')}
                              className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {rec.accountStatus === 'active' && (
                          <button
                            type="button"
                            onClick={() => updateStatus(rec._id, 'blocked')}
                            className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                          >
                            Block
                          </button>
                        )}
                        {(rec.accountStatus === 'blocked' ||
                          rec.accountStatus === 'rejected') && (
                          <button
                            type="button"
                            onClick={() => updateStatus(rec._id, 'active')}
                            className="rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                          >
                            Activate
                          </button>
                        )}
                      </div>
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
