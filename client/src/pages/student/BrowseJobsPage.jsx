import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  MapPin,
  Search,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import { formatDate } from '../../utils/formatters';

export default function BrowseJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    skills: '',
    minCGPA: '',
    jobType: 'all',
    sort: 'newest',
    page: 1,
  });

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set('search', filters.search);
      if (filters.location) params.set('location', filters.location);
      if (filters.skills) params.set('skills', filters.skills);
      if (filters.minCGPA) params.set('minCGPA', filters.minCGPA);
      if (filters.jobType !== 'all') params.set('jobType', filters.jobType);
      params.set('sort', filters.sort);
      params.set('page', filters.page);
      params.set('limit', 8);

      const res = await api.get(`/jobs?${params.toString()}`);
      setJobs(res.data.jobs || []);
      setPagination(res.data.pagination);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value, page: 1 }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Browse Jobs</h1>
        <p className="mt-1 text-sm text-slate-500">
          Discover active placement drives and view instant eligibility checks
        </p>
      </div>

      {/* Filters Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search job title or company..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm outline-none focus:border-navy-700"
            />
          </div>

          <input
            type="text"
            placeholder="Location (e.g. Bengaluru)"
            value={filters.location}
            onChange={(e) => handleFilterChange('location', e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-navy-700"
          />

          <input
            type="text"
            placeholder="Skills (e.g. React, SQL)"
            value={filters.skills}
            onChange={(e) => handleFilterChange('skills', e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-navy-700"
          />

          <input
            type="number"
            step="0.5"
            min="0"
            max="10"
            placeholder="Max Min-CGPA (e.g. 8)"
            value={filters.minCGPA}
            onChange={(e) => handleFilterChange('minCGPA', e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-navy-700"
          />

          <select
            value={filters.jobType}
            onChange={(e) => handleFilterChange('jobType', e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-navy-700"
          >
            <option value="all">All Job Types</option>
            <option value="Full-Time">Full-Time</option>
            <option value="Internship">Internship</option>
            <option value="Part-Time">Part-Time</option>
            <option value="Contract">Contract</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Showing {pagination?.total ?? 0} active opportunities
          </span>
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-slate-600">Sort by:</label>
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="deadline">Closing Soon</option>
              <option value="cgpa_asc">Lowest CGPA Cutoff</option>
            </select>
          </div>
        </div>
      </div>

      {/* Job List */}
      {loading ? (
        <LoadingSpinner label="Searching jobs..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No matching jobs found"
          description="Try broadening your search keywords, location, or CGPA filter."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="card-interactive flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">{job.title}</h2>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-slate-600">
                      <Building2 className="h-4 w-4 text-slate-400" />
                      {job.company?.name}
                    </p>
                  </div>
                  {job.hasApplied ? (
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                      Applied
                    </span>
                  ) : job.eligibility?.isEligible ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Eligible
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                      <XCircle className="h-3.5 w-3.5" />
                      Not Eligible
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1">
                    <MapPin className="h-3 w-3" />
                    {job.location}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-1">{job.jobType}</span>
                  <span className="rounded-md bg-slate-100 px-2 py-1 font-semibold text-slate-800">
                    {job.salary}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-1">
                    Min CGPA: {job.minimumCGPA}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {job.requiredSkills?.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                {!job.eligibility?.isEligible && job.eligibility?.reasons?.length > 0 && (
                  <p className="mt-3 rounded-lg bg-rose-50/70 px-3 py-2 text-xs text-rose-700">
                    Missing: {job.eligibility.reasons[0]}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-500">
                  Deadline: {formatDate(job.deadline)} • {job.openings} opening(s)
                </span>
                <Link
                  to={`/student/jobs/${job._id}`}
                  className="btn-primary px-3.5 py-1.5 text-xs"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination
        pagination={pagination}
        onPageChange={(newPage) => setFilters((prev) => ({ ...prev, page: newPage }))}
      />
    </div>
  );
}
