import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  FileCheck2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();
  const dashboardPath =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'recruiter'
      ? '/recruiter/dashboard'
      : '/student/dashboard';

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white bg-hero-grid">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 bg-navy-50 px-3.5 py-1 text-xs font-semibold text-navy-700 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-navy-600" />
              Enterprise Campus Placement Platform
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              Streamline Campus Hiring from{' '}
              <span className="bg-gradient-to-r from-navy-800 via-navy-600 to-sky-700 bg-clip-text text-transparent">
                Application to Offer
              </span>
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">
              HireTrack connects graduating students, verified recruiters, and placement
              administrators in one structured workspace with automated eligibility checks,
              interview scheduling, and real-time analytics.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              {user ? (
                <Link
                  to={dashboardPath}
                  className="btn-primary px-6 py-3"
                >
                  Open Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="btn-primary px-6 py-3"
                  >
                    Create Account
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-xs hover:border-slate-400 hover:bg-slate-50 active:scale-[0.98]"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Role Cards */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Purpose-Built for Every Placement Stakeholder
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Dedicated portals with strict role-based permissions and real-time workflow tracking.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="card-interactive p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700 ring-1 ring-navy-200/70">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">For Students</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Maintain your academic profile and resume, discover matching roles, verify
              eligibility instantly, and track every interview stage.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Automatic CGPA & skill eligibility check
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                One-click apply with stored resume
              </li>
            </ul>
          </div>

          <div className="card-interactive p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-200/70">
              <Building2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">For Recruiters</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Publish role criteria, filter applicants by CGPA and technical skills, inspect
              resumes, and schedule interviews from one pipeline.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Shortlist, schedule, and select candidates
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Automated applicant status notifications
              </li>
            </ul>
          </div>

          <div className="card-interactive p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">For Placement Cells</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Approve recruiter onboarding, oversee active drives, monitor placement rates, and
              analyze branch-wise hiring trends.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                MongoDB aggregation analytics
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Full audit trail & account governance
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Capabilities Strip */}
      <section className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3">
            <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-navy-700" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Verified Eligibility</h4>
              <p className="mt-1 text-xs text-slate-600">
                Both frontend previews and backend application endpoints enforce CGPA, branch,
                graduation year, and skill requirements.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-navy-700" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Secure Architecture</h4>
              <p className="mt-1 text-xs text-slate-600">
                JWT access and refresh tokens with HTTP-only cookies, bcrypt hashing, rate
                limiting, and strict role authorization.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-navy-700" />
            <div>
              <h4 className="text-sm font-semibold text-slate-900">Live Placement Metrics</h4>
              <p className="mt-1 text-xs text-slate-600">
                Interactive Recharts dashboards powered directly by real MongoDB aggregation
                pipelines.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
