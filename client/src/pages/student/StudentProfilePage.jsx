import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircle2, FileUp, Loader2, ExternalLink } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import { resolveFileUrl } from '../../utils/formatters';

export default function StudentProfilePage() {
  const { setUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [resumeMessage, setResumeMessage] = useState('');
  const [resumeError, setResumeError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm();

  useEffect(() => {
    api
      .get('/students/profile')
      .then((res) => {
        const p = res.data.profile;
        setProfile(p);
        reset({
          name: p.name || '',
          phone: p.phone || '',
          college: p.college || '',
          degree: p.degree || '',
          branch: p.branch || '',
          graduationYear: p.graduationYear || '',
          cgpa: p.cgpa ?? '',
          skills: (p.skills || []).join(', '),
          linkedin: p.linkedin || '',
          github: p.github || '',
          bio: p.bio || '',
        });
      })
      .finally(() => setLoading(false));
  }, [reset]);

  const onSubmit = async (data) => {
    setSaveMessage('');
    setSaveError('');
    try {
      const res = await api.put('/students/profile', data);
      setProfile(res.data.profile);
      setUser(res.data.user);
      setSaveMessage('Profile saved successfully.');
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Failed to update profile');
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResumeMessage('');
    setResumeError('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      const res = await api.post('/students/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile((prev) => ({ ...prev, resume: res.data.resume }));
      setUser(res.data.user);
      setResumeMessage('Resume uploaded successfully.');
    } catch (err) {
      setResumeError(err.response?.data?.message || 'Resume upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  if (loading) return <LoadingSpinner label="Loading your profile..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Student Profile & Resume</h1>
        <p className="mt-1 text-sm text-slate-500">
          Keep your academic records, skills, and resume accurate for job eligibility checks
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2"
        >
          <h2 className="text-base font-semibold text-slate-900">Academic & Technical Details</h2>

          {saveMessage && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {saveMessage}
            </div>
          )}
          {saveError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {saveError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('name', { required: true })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                type="email"
                disabled
                value={profile?.email || ''}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <input
                type="text"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('phone')}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                College Name
              </label>
              <input
                type="text"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('college')}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Degree
              </label>
              <input
                type="text"
                placeholder="B.Tech"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('degree')}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Branch
              </label>
              <input
                type="text"
                placeholder="CSE"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('branch')}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Graduation Year
              </label>
              <input
                type="number"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('graduationYear')}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                CGPA (out of 10)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('cgpa')}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Technical Skills (comma-separated)
              </label>
              <input
                type="text"
                placeholder="React, Node.js, MongoDB, Python"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('skills')}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                LinkedIn Profile URL
              </label>
              <input
                type="url"
                placeholder="https://linkedin.com/in/..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('linkedin')}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                GitHub Profile URL
              </label>
              <input
                type="url"
                placeholder="https://github.com/..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('github')}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Bio / Summary
              </label>
              <textarea
                rows={3}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('bio')}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Profile
          </button>
        </form>

        {/* Resume Upload Card */}
        <div className="h-fit rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Resume Upload</h2>
          <p className="mt-1 text-xs text-slate-500">
            Upload a PDF, DOC, or DOCX file (max 5 MB). Your active resume is attached when you
            apply to jobs.
          </p>

          {resumeMessage && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
              {resumeMessage}
            </div>
          )}
          {resumeError && (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
              {resumeError}
            </div>
          )}

          {profile?.resume?.url ? (
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-400">Current Resume</p>
              <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                {profile.resume.originalName || 'resume.pdf'}
              </p>
              <a
                href={resolveFileUrl(profile.resume.url)}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 hover:underline"
              >
                Open Resume
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : (
            <div className="mt-4 rounded-lg border border-dashed border-amber-300 bg-amber-50/70 p-4 text-xs text-amber-800">
              No resume uploaded yet. You must upload a resume before applying for jobs.
            </div>
          )}

          <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileUp className="h-4 w-4 text-navy-700" />
            )}
            {uploading ? 'Uploading...' : profile?.resume?.url ? 'Replace Resume' : 'Upload Resume'}
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleResumeUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
