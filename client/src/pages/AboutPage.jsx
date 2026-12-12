import { CheckCircle2, Layers, Lock, Database } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <h1 className="text-3xl font-bold text-slate-900">About HireTrack</h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          HireTrack is a full-stack Placement Management System built with the MERN stack
          (MongoDB, Express.js, React, and Node.js) to modernize university recruitment drives.
          It eliminates spreadsheet chaos by giving placement officers, corporate recruiters,
          and graduating students a unified, auditable hiring pipeline.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <Layers className="h-6 w-6 text-navy-700" />
            <h2 className="mt-3 text-sm font-semibold text-slate-900">Clean Architecture</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Modular Express controllers, validation layers, dedicated service modules, and
              reusable React components.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <Lock className="h-6 w-6 text-navy-700" />
            <h2 className="mt-3 text-sm font-semibold text-slate-900">Role-Based Security</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Students, recruiters, and administrators operate inside isolated permission
              boundaries enforced on every API route.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
            <Database className="h-6 w-6 text-navy-700" />
            <h2 className="mt-3 text-sm font-semibold text-slate-900">Real-Time Analytics</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Placement success rates, monthly trends, and branch-wise statistics computed via
              MongoDB aggregation pipelines.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-8">
          <h2 className="text-lg font-semibold text-slate-900">Core Capabilities</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              'Automated backend & frontend eligibility verification',
              'Duplicate application prevention via compound database indexes',
              'Resume upload with MIME/size validation & Cloudinary storage',
              'Interview scheduling with instant email and in-app alerts',
              'Recruiter approval workflow governed by placement admins',
              'Comprehensive activity logs across all recruitment milestones',
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/register"
            className="rounded-lg bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
          >
            Get Started
          </Link>
          <Link
            to="/login"
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
