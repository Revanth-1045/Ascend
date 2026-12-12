import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('student');
  const [serverError, setServerError] = useState('');
  const [pendingMessage, setPendingMessage] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    shouldUnregister: true,
  });

  const onSubmit = async (data) => {
    setServerError('');
    setPendingMessage('');
    try {
      const payload = { ...data, role };
      const res = await registerUser(payload);
      if (res.pendingApproval) {
        setPendingMessage(res.message);
        return;
      }
      navigate('/student/dashboard');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed');
    }
  };

  if (pendingMessage) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md flex-col justify-center px-4 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card-hover">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Registration Submitted</h1>
          <p className="mt-2 text-sm text-slate-600">{pendingMessage}</p>
          <Link to="/login" className="btn-primary mt-6">
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-8 shadow-card-hover">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Create your HireTrack account</h1>
          <p className="mt-1 text-sm text-slate-500">
            All fields marked with * are required to complete registration
          </p>
        </div>

        {/* Role Selector */}
        <div className="mb-6 grid grid-cols-2 gap-3 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              role === 'student'
                ? 'bg-white text-navy-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Student Account
          </button>
          <button
            type="button"
            onClick={() => setRole('recruiter')}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              role === 'recruiter'
                ? 'bg-white text-navy-800 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Recruiter Account
          </button>
        </div>

        {serverError && (
          <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Full Name *
              </label>
              <input
                type="text"
                placeholder="John Doe"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                {...register('name', { required: 'Full name is required' })}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Email Address *
              </label>
              <input
                type="email"
                placeholder="name@example.com"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                {...register('email', { required: 'Email is required' })}
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Password *
              </label>
              <input
                type="password"
                placeholder="Min. 6 characters"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'At least 6 characters' },
                })}
              />
              {errors.password && (
                <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Phone Number *
              </label>
              <input
                type="text"
                placeholder="+91-9876543210"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                {...register('phone', { required: 'Phone number is required' })}
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>
              )}
            </div>
          </div>

          {role === 'student' ? (
            <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  College Name *
                </label>
                <input
                  type="text"
                  placeholder="National Institute of Technology"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                  {...register('college', { required: 'College name is required' })}
                />
                {errors.college && (
                  <p className="mt-1 text-xs text-rose-600">{errors.college.message}</p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Degree *
                </label>
                <input
                  type="text"
                  placeholder="B.Tech"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                  {...register('degree', { required: 'Degree is required' })}
                />
                {errors.degree && (
                  <p className="mt-1 text-xs text-rose-600">{errors.degree.message}</p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Branch *
                </label>
                <input
                  type="text"
                  placeholder="CSE / IT / ECE"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                  {...register('branch', { required: 'Branch is required' })}
                />
                {errors.branch && (
                  <p className="mt-1 text-xs text-rose-600">{errors.branch.message}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Grad Year *
                  </label>
                  <input
                    type="number"
                    placeholder="2026"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                    {...register('graduationYear', {
                      required: 'Grad year is required',
                      min: { value: 2000, message: 'Min 2000' },
                      max: { value: 2040, message: 'Max 2040' },
                    })}
                  />
                  {errors.graduationYear && (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors.graduationYear.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    CGPA *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="8.5"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                    {...register('cgpa', {
                      required: 'CGPA is required',
                      min: { value: 0, message: 'Min 0' },
                      max: { value: 10, message: 'Max 10' },
                    })}
                  />
                  {errors.cgpa && (
                    <p className="mt-1 text-xs text-rose-600">{errors.cgpa.message}</p>
                  )}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Technical Skills (comma-separated) *
                </label>
                <input
                  type="text"
                  placeholder="React, Node.js, MongoDB, Python"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                  {...register('skills', { required: 'At least one skill is required' })}
                />
                {errors.skills && (
                  <p className="mt-1 text-xs text-rose-600">{errors.skills.message}</p>
                )}
              </div>
            </div>
          ) : (
            <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Company Name *
                </label>
                <input
                  type="text"
                  placeholder="Acme Tech Pvt. Ltd."
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                  {...register('companyName', {
                    required: 'Company name is required',
                  })}
                />
                {errors.companyName && (
                  <p className="mt-1 text-xs text-rose-600">{errors.companyName.message}</p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Industry *
                </label>
                <input
                  type="text"
                  placeholder="Software / Fintech"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                  {...register('industry', { required: 'Industry is required' })}
                />
                {errors.industry && (
                  <p className="mt-1 text-xs text-rose-600">{errors.industry.message}</p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Company Location *
                </label>
                <input
                  type="text"
                  placeholder="Bengaluru, India"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15"
                  {...register('companyLocation', {
                    required: 'Company location is required',
                  })}
                />
                {errors.companyLocation && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.companyLocation.message}
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
                  Note: New recruiter accounts require placement administrator approval before
                  signing in.
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary mt-2 w-full"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Create {role === 'recruiter' ? 'Recruiter' : 'Student'} Account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-navy-700 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
