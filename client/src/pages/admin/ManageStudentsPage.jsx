import { useEffect, useState, useCallback } from 'react';
import { ExternalLink, Search, Users } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import { resolveFileUrl } from '../../utils/formatters';

export default function ManageStudentsPage() {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        role: 'student',
        accountStatus: statusFilter,
        search,
        page,
        limit: 12,
      });
      const res = await api.get(`/admin/users?${params.toString()}`);
      setStudents(res.data.users || []);
      setPagination(res.data.pagination);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const updateStatus = async (id, accountStatus) => {
    await api.patch(`/admin/users/${id}/status`, { accountStatus });
    setStudents((prev) =>
      prev.map((s) => (s._id === id ? { ...s, accountStatus } : s))
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manage Students</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review registered students, academic profiles, and account access
        </p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name, email, branch, college..."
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
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading students..." />
      ) : students.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No students found"
          description="No registered students match the current filter."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Academics</th>
                  <th className="px-5 py-3.5">Resume</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {students.map((stu) => (
                  <tr key={stu._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{stu.name}</p>
                      <p className="text-xs text-slate-500">{stu.email}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <p className="font-semibold text-slate-800">
                        {stu.branch || '—'} • CGPA: {stu.cgpa ?? '—'}
                      </p>
                      <p>Batch {stu.graduationYear || '—'}</p>
                    </td>
                    <td className="px-5 py-4">
                      {stu.resume?.url ? (
                        <a
                          href={resolveFileUrl(stu.resume.url)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:underline"
                        >
                          View <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">Not uploaded</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={stu.accountStatus} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      {stu.accountStatus === 'active' ? (
                        <button
                          type="button"
                          onClick={() => updateStatus(stu._id, 'blocked')}
                          className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          Block
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateStatus(stu._id, 'active')}
                          className="rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                        >
                          Activate
                        </button>
                      )}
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
