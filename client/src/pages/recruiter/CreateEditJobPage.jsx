import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Loader2 } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function CreateEditJobPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      jobType: 'Full-Time',
      minimumCGPA: 7.0,
      graduationYear: 2026,
      openings: 1,
    },
  });

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/jobs/${id}`)
      .then((res) => {
        const j = res.data.job;
        reset({
          title: j.title,
          description: j.description,
          requiredSkills: (j.requiredSkills || []).join(', '),
          minimumCGPA: j.minimumCGPA,
          eligibleBranches: (j.eligibleBranches || []).join(', '),
          graduationYear: j.graduationYear,
          location: j.location,
          jobType: j.jobType,
          salary: j.salary,
          deadline: j.deadline ? j.deadline.slice(0, 10) : '',
          openings: j.openings,
          status: j.status,
        });
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load job'))
      .finally(() => setLoading(false));
  }, [id, isEdit, reset]);

  const onSubmit = async (data) => {
    setError('');
    try {
      if (isEdit) {
        await api.put(`/jobs/${id}`, data);
      } else {
        await api.post('/jobs', data);
      }
      navigate('/recruiter/jobs');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save job posting');
    }
  };

  if (loading) return <LoadingSpinner label="Loading job posting..." />;

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate('/recruiter/jobs')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Manage Jobs
      </button>

      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">
          {isEdit ? 'Edit Job Posting' : 'Create New Job Posting'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Define role criteria so students receive automated eligibility feedback
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Job Title *
              </label>
              <input
                type="text"
                required
                placeholder="Software Development Engineer - I"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('title', { required: true })}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Job Location *
              </label>
              <input
                type="text"
                required
                placeholder="Bengaluru / Remote"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('location', { required: true })}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Job Type *
              </label>
              <select
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('jobType')}
              >
                <option value="Full-Time">Full-Time</option>
                <option value="Internship">Internship</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Salary Package *
              </label>
              <input
                type="text"
                required
                placeholder="12 LPA or ₹40,000/month"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('salary', { required: true })}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Number of Openings *
              </label>
              <input
                type="number"
                min="1"
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('openings', { required: true })}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Minimum CGPA
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('minimumCGPA')}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Target Graduation Year *
              </label>
              <input
                type="number"
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('graduationYear', { required: true })}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Application Deadline *
              </label>
              <input
                type="date"
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('deadline', { required: true })}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Eligible Branches (comma-separated, leave blank for all)
              </label>
              <input
                type="text"
                placeholder="CSE, IT, ECE"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('eligibleBranches')}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Required Skills (comma-separated)
              </label>
              <input
                type="text"
                placeholder="React, Node.js, MongoDB, SQL"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('requiredSkills')}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Job Description *
              </label>
              <textarea
                rows={5}
                required
                placeholder="Describe responsibilities, tech stack, and selection rounds..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('description', { required: true })}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? 'Save Changes' : 'Publish Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
