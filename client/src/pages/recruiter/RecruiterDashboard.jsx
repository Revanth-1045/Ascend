import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Award, Briefcase, CalendarClock, PlusCircle, Sparkles, Users } from 'lucide-react';
import api from '../../services/api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate, formatDateTime } from '../../utils/formatters';

export default function RecruiterDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/recruiters/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading recruiter dashboard..." />;
  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  const { stats, statusChart, jobApplicantChart, recentApplications, upcomingInterviews } =
    data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Recruiter Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor active job postings, applicant pipelines, and upcoming interviews
          </p>
        </div>
        <Link
          to="/recruiter/jobs/new"
          className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
        >
          <PlusCircle className="h-4 w-4" />
          Post New Job
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          title="Total Jobs"
          value={stats.totalJobs}
          subtitle={`${stats.activeJobs} active`}
          icon={Briefcase}
          accent="navy"
        />
        <StatCard
          title="Active Jobs"
          value={stats.activeJobs}
          icon={Briefcase}
          accent="blue"
        />
        <StatCard
          title="Total Applicants"
          value={stats.totalApplicants}
          icon={Users}
          accent="indigo"
        />
        <StatCard
          title="Shortlisted"
          value={stats.shortlisted}
          subtitle={`${stats.interviewScheduled} interview(s)`}
          icon={Sparkles}
          accent="amber"
        />
        <StatCard
          title="Selected"
          value={stats.selected}
          icon={Award}
          accent="emerald"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Applicants by Job Posting
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={jobApplicantChart} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="jobTitle" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="applicants" name="Applicants" fill="#1b365d" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Candidate Pipeline Breakdown
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChart} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="count" name="Candidates" fill="#2d5a8c" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Applications</h2>
            <Link
              to="/recruiter/applicants"
              className="text-xs font-semibold text-navy-700 hover:underline"
            >
              Manage all applicants
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No applications received yet.
            </p>
          ) : (
            <div className="space-y-3">
              {recentApplications.map((app) => (
                <Link
                  key={app._id}
                  to={`/recruiter/applicants/${app._id}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 px-4 py-3 transition hover:bg-slate-50"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {app.student?.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Applied for {app.job?.title} • CGPA {app.student?.cgpa ?? '—'} •{' '}
                      {formatDate(app.appliedAt)}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Upcoming Interviews</h2>
            <CalendarClock className="h-4 w-4 text-slate-400" />
          </div>
          {upcomingInterviews.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No upcoming interviews.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingInterviews.map((iv) => (
                <div
                  key={iv._id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3.5"
                >
                  <p className="text-sm font-semibold text-slate-900">{iv.student?.name}</p>
                  <p className="text-xs text-slate-600">{iv.job?.title}</p>
                  <p className="mt-1.5 text-xs font-medium text-navy-700">
                    {formatDateTime(iv.date)} ({iv.mode})
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
