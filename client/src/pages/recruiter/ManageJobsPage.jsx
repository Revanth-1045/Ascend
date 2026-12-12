import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Edit3, PlusCircle, Trash2, Users } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatters';

export default function ManageJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/recruiters/jobs?status=${statusFilter}`);
      setJobs(res.data.jobs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [statusFilter]);

  const toggleStatus = async (job) => {
    const nextStatus = job.status === 'active' ? 'closed' : 'active';
    await api.put(`/jobs/${job._id}`, { status: nextStatus });
    setJobs((prev) =>
      prev.map((j) => (j._id === job._id ? { ...j, status: nextStatus } : j))
    );
  };

  const handleDelete = async (id) => {
    await api.delete(`/jobs/${id}`);
    setJobs((prev) => prev.filter((j) => j._id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Job Postings</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, edit, close, or review applicants for your job openings
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none"
          >
            <option value="all">All Jobs</option>
            <option value="active">Active Only</option>
            <option value="closed">Closed Only</option>
          </select>
          <Link
            to="/recruiter/jobs/new"
            className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-900"
          >
            <PlusCircle className="h-4 w-4" />
            Create Job
          </Link>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading job postings..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs posted yet"
          description="Publish your first job opening to start receiving student applications."
          action={
            <Link
              to="/recruiter/jobs/new"
              className="rounded-lg bg-navy-800 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-900"
            >
              Post a Job
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Job Title</th>
                  <th className="px-5 py-3.5">Criteria</th>
                  <th className="px-5 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5">Applicants</th>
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
                        {job.location} • {job.jobType} • {job.salary}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <p>Min CGPA: {job.minimumCGPA}</p>
                      <p>Batch: {job.graduationYear}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{formatDate(job.deadline)}</td>
                    <td className="px-5 py-4">
                      <Link
                        to={`/recruiter/applicants?jobId=${job._id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-navy-700 hover:bg-slate-200"
                      >
                        <Users className="h-3.5 w-3.5" />
                        {job.applicantCount}
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => toggleStatus(job)}
                          className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          {job.status === 'active' ? 'Close' : 'Reopen'}
                        </button>
                        <Link
                          to={`/recruiter/jobs/${job._id}/edit`}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                          title="Edit job"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(job._id)}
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
    </div>
  );
}
