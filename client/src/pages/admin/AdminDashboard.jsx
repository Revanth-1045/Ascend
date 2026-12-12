import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Activity,
  Award,
  Briefcase,
  Building2,
  FileText,
  Percent,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import StatCard from '../../components/StatCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDateTime } from '../../utils/formatters';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load admin analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading platform overview..." />;
  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error}
      </div>
    );
  }

  const { stats, monthlyStats, branchStats, recentActivity } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Placement Cell Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Platform-wide recruitment analytics, approvals, and live hiring activity
          </p>
        </div>
        {stats.pendingRecruiters > 0 && (
          <Link
            to="/admin/recruiters"
            className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
          >
            {stats.pendingRecruiters} Recruiter(s) Pending Approval →
          </Link>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard title="Students" value={stats.totalStudents} icon={Users} accent="navy" />
        <StatCard
          title="Recruiters"
          value={stats.totalRecruiters}
          subtitle={`${stats.pendingRecruiters} pending`}
          icon={Building2}
          accent="blue"
        />
        <StatCard
          title="Jobs Posted"
          value={stats.totalJobs}
          subtitle={`${stats.activeJobs} active`}
          icon={Briefcase}
          accent="indigo"
        />
        <StatCard
          title="Applications"
          value={stats.totalApplications}
          icon={FileText}
          accent="amber"
        />
        <StatCard
          title="Selected"
          value={stats.totalSelectedStudents}
          icon={Award}
          accent="emerald"
        />
        <StatCard
          title="Success Rate"
          value={`${stats.placementSuccessRate}%`}
          icon={Percent}
          accent="emerald"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Monthly Application Statistics
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Last 6 months application volume vs. candidate selections
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyStats} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="applications"
                  name="Applications"
                  stroke="#1b365d"
                  strokeWidth={2.5}
                />
                <Line
                  type="monotone"
                  dataKey="selected"
                  name="Selected"
                  stroke="#059669"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Branch-wise Placement Statistics
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Registered students vs. placed students by academic branch
          </p>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchStats} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="branch" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="totalStudents" name="Total Students" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="placedStudents" name="Placed Students" fill="#1b365d" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Platform Activity */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4 text-navy-700" />
          <h2 className="text-base font-semibold text-slate-900">Recent Platform Activity</h2>
        </div>

        {recentActivity.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No recent activity logged.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentActivity.map((item) => (
              <div
                key={item._id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <p className="text-slate-800">{item.description}</p>
                  <p className="text-xs text-slate-400">
                    Action: {item.action} • {item.actor?.name || 'System'}
                  </p>
                </div>
                <span className="text-xs text-slate-400">
                  {formatDateTime(item.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
