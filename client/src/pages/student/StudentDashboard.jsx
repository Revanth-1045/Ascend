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
import {
  ArrowRight,
  Award,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  Sparkles,
  XCircle,
} from 'lucide-react';
import api from '../../services/api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { formatDate, formatDateTime } from '../../utils/formatters';

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/students/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading student dashboard..." />;
  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  const { stats, statusChart, recentApplications, recentJobs, upcomingInterviews, recentActivity } =
    data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Student Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your applications, job eligibility, and upcoming interviews
          </p>
        </div>
        <Link
          to="/student/jobs"
          className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
        >
          Browse Open Jobs
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Applications"
          value={stats.totalApplications}
          icon={FileText}
          accent="navy"
        />
        <StatCard
          title="Under Review"
          value={stats.underReview}
          icon={Clock}
          accent="blue"
        />
        <StatCard
          title="Shortlisted"
          value={stats.shortlisted + stats.interviewScheduled}
          subtitle={`${stats.interviewScheduled} interview(s) scheduled`}
          icon={Sparkles}
          accent="indigo"
        />
        <StatCard
          title="Selected"
          value={stats.selected}
          icon={Award}
          accent="emerald"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Application Status Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">
            Application Status Overview
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Distribution across recruitment stages
          </p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChart} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Applications" fill="#1b365d" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Interviews */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Upcoming Interviews</h2>
            <CalendarClock className="h-4 w-4 text-slate-400" />
          </div>

          <div className="mt-4 space-y-3">
            {upcomingInterviews.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No interviews scheduled yet.
              </p>
            ) : (
              upcomingInterviews.map((iv) => (
                <div
                  key={iv._id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3.5"
                >
                  <p className="text-sm font-semibold text-slate-900">{iv.job?.title}</p>
                  <p className="text-xs text-slate-600">{iv.job?.company?.name}</p>
                  <p className="mt-2 text-xs font-medium text-navy-700">
                    {formatDateTime(iv.date)} ({iv.mode})
                  </p>
                  {iv.meetingLink && (
                    <a
                      href={iv.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-block text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Join Meeting Link
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Jobs & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Job Postings</h2>
            <Link
              to="/student/jobs"
              className="text-xs font-semibold text-navy-700 hover:underline"
            >
              View all
            </Link>
          </div>

          {recentJobs.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No active jobs"
              description="Check back soon for new placement opportunities."
            />
          ) : (
            <div className="space-y-3">
              {recentJobs.map((job) => (
                <Link
                  key={job._id}
                  to={`/student/jobs/${job._id}`}
                  className="block rounded-lg border border-slate-200 p-4 transition hover:border-navy-600/40 hover:bg-slate-50/70"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{job.title}</h3>
                      <p className="text-xs text-slate-600">
                        {job.company?.name} • {job.location} • {job.salary}
                      </p>
                    </div>
                    {job.eligibility?.isEligible ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Eligible
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                        <XCircle className="h-3.5 w-3.5" />
                        Not Eligible
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    Deadline: {formatDate(job.deadline)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Applications & Activity</h2>
            <Link
              to="/student/applications"
              className="text-xs font-semibold text-navy-700 hover:underline"
            >
              My applications
            </Link>
          </div>

          <div className="space-y-3">
            {recentApplications.map((app) => (
              <div
                key={app._id}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{app.job?.title}</p>
                  <p className="text-xs text-slate-500">
                    {app.job?.company?.name} • Applied {formatDate(app.appliedAt)}
                  </p>
                </div>
                <StatusBadge status={app.status} />
              </div>
            ))}

            {recentApplications.length === 0 && recentActivity.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-500">
                No recent activity yet. Browse open roles to start applying.
              </p>
            )}

            {recentActivity.slice(0, 4).map((act) => (
              <div key={act._id} className="border-l-2 border-slate-200 pl-3 py-1">
                <p className="text-xs text-slate-700">{act.description}</p>
                <p className="text-[11px] text-slate-400">{formatDateTime(act.createdAt)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
