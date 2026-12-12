import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarClock, ExternalLink, Search, Users } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, resolveFileUrl } from '../../utils/formatters';

const STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected',
];

export default function ApplicantsPage() {
  const [searchParams] = useSearchParams();
  const [applicants, setApplicants] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    jobId: searchParams.get('jobId') || 'all',
    status: 'all',
    minCGPA: '',
    skills: '',
    search: '',
  });

  // Schedule Interview modal state
  const [modalApp, setModalApp] = useState(null);
  const [ivForm, setIvForm] = useState({
    date: '',
    mode: 'Online',
    meetingLink: '',
    location: '',
    notes: '',
  });
  const [savingIv, setSavingIv] = useState(false);

  useEffect(() => {
    api.get('/recruiters/jobs').then((res) => setJobs(res.data.jobs || []));
  }, []);

  const fetchApplicants = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.jobId !== 'all') params.set('jobId', filters.jobId);
      if (filters.status !== 'all') params.set('status', filters.status);
      if (filters.minCGPA) params.set('minCGPA', filters.minCGPA);
      if (filters.skills) params.set('skills', filters.skills);
      if (filters.search) params.set('search', filters.search);

      const res = await api.get(`/recruiters/applicants?${params.toString()}`);
      setApplicants(res.data.applicants || []);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchApplicants();
  }, [fetchApplicants]);

  const updateStatus = async (applicationId, newStatus) => {
    await api.patch(`/applications/${applicationId}/status`, { status: newStatus });
    setApplicants((prev) =>
      prev.map((a) => (a._id === applicationId ? { ...a, status: newStatus } : a))
    );
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    if (!modalApp) return;
    setSavingIv(true);
    try {
      await api.post('/interviews', {
        applicationId: modalApp._id,
        ...ivForm,
      });
      setApplicants((prev) =>
        prev.map((a) =>
          a._id === modalApp._id ? { ...a, status: 'Interview Scheduled' } : a
        )
      );
      setModalApp(null);
      setIvForm({ date: '', mode: 'Online', meetingLink: '', location: '', notes: '' });
    } finally {
      setSavingIv(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Applicants</h1>
        <p className="mt-1 text-sm text-slate-500">
          Screen candidates, review resumes, update statuses, and schedule interviews
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search name, branch..."
              value={filters.search}
              onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm outline-none focus:border-navy-700"
            />
          </div>

          <select
            value={filters.jobId}
            onChange={(e) => setFilters((p) => ({ ...p, jobId: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none"
          >
            <option value="all">All Job Postings</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title}
              </option>
            ))}
          </select>

          <select
            value={filters.status}
            onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none"
          >
            <option value="all">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <input
            type="number"
            step="0.1"
            min="0"
            max="10"
            placeholder="Min CGPA (e.g. 8.0)"
            value={filters.minCGPA}
            onChange={(e) => setFilters((p) => ({ ...p, minCGPA: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none"
          />

          <input
            type="text"
            placeholder="Skills (e.g. React, Node.js)"
            value={filters.skills}
            onChange={(e) => setFilters((p) => ({ ...p, skills: e.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading applicants..." />
      ) : applicants.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching applicants"
          description="Adjust your filters or wait for candidates to apply to your openings."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Candidate</th>
                  <th className="px-5 py-3.5">Applied Role</th>
                  <th className="px-5 py-3.5">CGPA & Branch</th>
                  <th className="px-5 py-3.5">Resume</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {applicants.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <Link
                        to={`/recruiter/applicants/${app._id}`}
                        className="font-semibold text-slate-900 hover:text-navy-700"
                      >
                        {app.student?.name}
                      </Link>
                      <p className="text-xs text-slate-500">{app.student?.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">{app.job?.title}</p>
                      <p className="text-xs text-slate-400">
                        Applied {formatDate(app.appliedAt)}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <p className="font-semibold text-slate-800">
                        CGPA: {app.student?.cgpa ?? '—'}
                      </p>
                      <p>
                        {app.student?.branch || '—'} • {app.student?.graduationYear || '—'}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <a
                        href={resolveFileUrl(app.resume?.url)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:underline"
                      >
                        Resume
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={app.status}
                        onChange={(e) => updateStatus(app._id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 outline-none focus:border-navy-700"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setModalApp(app)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <CalendarClock className="h-3.5 w-3.5 text-navy-700" />
                          Interview
                        </button>
                        <Link
                          to={`/recruiter/applicants/${app._id}`}
                          className="rounded-lg bg-navy-800 px-2.5 py-1 text-xs font-semibold text-white hover:bg-navy-900"
                        >
                          Profile
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      {modalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md animate-scale-in rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-slate-900">Schedule Interview</h2>
            <p className="mt-1 text-xs text-slate-500">
              Candidate: {modalApp.student?.name} • {modalApp.job?.title}
            </p>

            <form onSubmit={handleScheduleInterview} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={ivForm.date}
                  onChange={(e) => setIvForm((p) => ({ ...p, date: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Mode</label>
                <select
                  value={ivForm.mode}
                  onChange={(e) => setIvForm((p) => ({ ...p, mode: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none"
                >
                  <option value="Online">Online</option>
                  <option value="In-Person">In-Person</option>
                  <option value="Phone">Phone</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Meeting Link / Venue
                </label>
                <input
                  type="text"
                  placeholder="https://meet.google.com/..."
                  value={ivForm.meetingLink}
                  onChange={(e) => setIvForm((p) => ({ ...p, meetingLink: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Notes</label>
                <textarea
                  rows={2}
                  placeholder="Round details or instructions..."
                  value={ivForm.notes}
                  onChange={(e) => setIvForm((p) => ({ ...p, notes: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalApp(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingIv}
                  className="rounded-lg bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900 disabled:opacity-60"
                >
                  {savingIv ? 'Scheduling...' : 'Confirm Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
