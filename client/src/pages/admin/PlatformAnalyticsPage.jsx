import { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function PlatformAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Computing placement analytics..." />;
  if (!data) return null;

  const { stats, monthlyStats, branchStats } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">
          Deep dive into campus placement efficiency, branch conversion, and monthly trends
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            6-Month Recruitment Velocity
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyStats} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="applications"
                  name="Applications"
                  stroke="#1b365d"
                  fill="#e2ebf5"
                />
                <Area
                  type="monotone"
                  dataKey="selected"
                  name="Offers / Selected"
                  stroke="#059669"
                  fill="#d1fae5"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">
            Branch Placement Rate (%)
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchStats} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="branch" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis unit="%" tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Bar
                  dataKey="placementRate"
                  name="Placement Rate (%)"
                  fill="#1b365d"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Branch Breakdown Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            Branch-wise Placement Summary (Overall Success Rate: {stats.placementSuccessRate}%)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3.5">Branch</th>
                <th className="px-6 py-3.5">Registered Students</th>
                <th className="px-6 py-3.5">Placed Students</th>
                <th className="px-6 py-3.5">Placement Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {branchStats.map((row) => (
                <tr key={row.branch}>
                  <td className="px-6 py-3.5 font-semibold text-slate-900">{row.branch}</td>
                  <td className="px-6 py-3.5 text-slate-700">{row.totalStudents}</td>
                  <td className="px-6 py-3.5 font-medium text-emerald-700">
                    {row.placedStudents}
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-navy-700">
                    {row.placementRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
