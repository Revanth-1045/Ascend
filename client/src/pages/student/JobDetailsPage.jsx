import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Globe,
  Loader2,
  MapPin,
  Users,
  XCircle,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

export default function JobDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api
      .get(`/jobs/${id}`)
      .then((res) => setJob(res.data.job))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load job'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setApplying(true);
    try {
      await api.post(`/applications/${id}`, { coverLetter });
      setSuccess('Application submitted successfully!');
      setJob((prev) => ({ ...prev, hasApplied: true }));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading job details..." />;
  if (!job) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error || 'Job not found'}
      </div>
    );
  }

  const eligibility = job.eligibility;
  const hasResume = Boolean(user?.resume?.url);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Jobs
      </button>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Job Description */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{job.title}</h1>
                <p className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-600">
                  <Building2 className="h-4 w-4 text-slate-400" />
                  {job.company?.name}
                </p>
              </div>
              <span className="rounded-lg bg-navy-50 px-3 py-1.5 text-sm font-bold text-navy-800">
                {job.salary}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {job.location}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5">
                {job.jobType}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5">
                <Users className="h-3.5 w-3.5 text-slate-400" />
                {job.openings} Opening(s)
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Apply by {formatDate(job.deadline)}
              </span>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-5">
              <h2 className="text-base font-semibold text-slate-900">Job Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {job.description}
              </p>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-5">
              <h2 className="text-base font-semibold text-slate-900">Requirements</h2>
              <dl className="mt-3 grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-400">
                    Minimum CGPA
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900">{job.minimumCGPA}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-400">
                    Graduation Year
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900">{job.graduationYear}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-400">
                    Eligible Branches
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {job.eligibleBranches?.length > 0
                      ? job.eligibleBranches.join(', ')
                      : 'All Branches'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-slate-400">
                    Required Skills
                  </dt>
                  <dd className="mt-1.5 flex flex-wrap gap-1.5">
                    {job.requiredSkills?.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                      >
                        {s}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {job.company && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">
                About {job.company.name}
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                {job.company.description || 'No company description provided.'}
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                {job.company.industry && <span>Industry: {job.company.industry}</span>}
                {job.company.location && <span>HQ: {job.company.location}</span>}
                {job.company.website && (
                  <a
                    href={job.company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-navy-700 hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Website
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Eligibility & Application Sidebar */}
        <div className="space-y-6">
          {eligibility && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  Eligibility Check
                </h2>
                {eligibility.isEligible ? (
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

              <ul className="mt-4 space-y-2.5 text-xs">
                <li className="flex items-center gap-2">
                  {eligibility.details.cgpaMet ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-600" />
                  )}
                  <span className="text-slate-700">
                    CGPA ≥ {job.minimumCGPA} (Yours: {user?.cgpa ?? 0})
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  {eligibility.details.graduationYearMet ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-600" />
                  )}
                  <span className="text-slate-700">
                    Batch {job.graduationYear} (Yours: {user?.graduationYear || 'Unset'})
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  {eligibility.details.branchMet ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-600" />
                  )}
                  <span className="text-slate-700">
                    Branch:{' '}
                    {job.eligibleBranches?.length
                      ? job.eligibleBranches.join(', ')
                      : 'All'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  {eligibility.details.skillsMet ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  )}
                  <span className="text-slate-700">
                    {eligibility.details.skillsMet
                      ? 'All required skills matched'
                      : `Missing skills: ${eligibility.details.missingSkills.join(', ')}`}
                  </span>
                </li>
              </ul>

              {!eligibility.isEligible && (
                <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                  Update your{' '}
                  <Link to="/student/profile" className="font-semibold text-navy-700 underline">
                    Student Profile
                  </Link>{' '}
                  if your CGPA or skills are outdated.
                </p>
              )}
            </div>
          )}

          {/* Apply Box */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Apply for this Role</h2>

            {success && (
              <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
                {success}
              </div>
            )}
            {error && (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {job.hasApplied ? (
              <div className="mt-4 space-y-3">
                <p className="rounded-lg bg-blue-50 p-3 text-xs font-medium text-blue-800">
                  You have already applied to this position.
                </p>
                <Link
                  to="/student/applications"
                  className="block rounded-lg border border-slate-300 px-4 py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Track Application Status
                </Link>
              </div>
            ) : !hasResume ? (
              <div className="mt-4 space-y-3">
                <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                  Please upload your resume in your profile before applying.
                </p>
                <Link
                  to="/student/profile"
                  className="block rounded-lg bg-navy-800 px-4 py-2 text-center text-xs font-semibold text-white hover:bg-navy-900"
                >
                  Upload Resume Now
                </Link>
              </div>
            ) : (
              <form onSubmit={handleApply} className="mt-4 space-y-4">
                <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                  Attached resume:{' '}
                  <span className="font-semibold text-slate-900">
                    {user.resume.originalName || 'resume.pdf'}
                  </span>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Cover Note (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Briefly highlight relevant projects or experience..."
                    className="w-full rounded-lg border border-slate-300 p-2.5 text-xs outline-none focus:border-navy-700"
                  />
                </div>
                <button
                  type="submit"
                  disabled={applying || !eligibility?.isEligible || job.status !== 'active'}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-navy-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {applying && <Loader2 className="h-4 w-4 animate-spin" />}
                  {eligibility?.isEligible ? 'Submit Application' : 'Ineligible to Apply'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
