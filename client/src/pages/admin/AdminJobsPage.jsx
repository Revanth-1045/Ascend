import { useEffect, useState, useCallback } from 'react';
import { Briefcase, Search, Trash2 } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import { formatDate } from '../../utils/formatters';

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        search,
        page,
        limit: 12,
      });
      const res = await api.get(`/admin/jobs?${params.toString()}`);
      setJobs(res.data.jobs || []);
      setPagination(res.data.pagination);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const toggleJobStatus = async (job) => {
    const next = job.status === 'active' ? 'closed' : 'active';
    await api.put(`/jobs/${job._id}`, { status: next });
    setJobs((prev) =>
      prev.map((j) => (j._id === job._id ? { ...j, status: next } : j))
    );
  };

  const deleteJob = async (id) => {
    await api.delete(`/jobs/${id}`);
    setJobs((prev) => prev.filter((j) => j._id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manage All Job Postings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor, close, or remove inappropriate job postings across the platform
        </p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search job title or location..."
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
          <option value="all">All Jobs</option>
          <option value="active">Active</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading job postings..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs found"
          description="No job postings match the current filter."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Role & Company</th>
                  <th className="px-5 py-3.5">Posted By</th>
                  <th className="px-5 py-3.5">Applicants</th>
                  <th className="px-5 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{job.title}</p>
                      <p className="text-xs text-slate-500">
                        {job.company?.name} • {job.location} • {job.salary}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      {job.recruiter?.name}
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {job.applicantCount}
                    </td>
                    <td className="px-5 py-4 text-slate-600">{formatDate(job.deadline)}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => toggleJobStatus(job)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          {job.status === 'active' ? 'Close' : 'Reopen'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteJob(job._id)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Delete job"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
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
