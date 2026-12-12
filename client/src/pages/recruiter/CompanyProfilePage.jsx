import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Building2, CheckCircle2, ImagePlus, Loader2 } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import { resolveFileUrl } from '../../utils/formatters';

export default function CompanyProfilePage() {
  const { setCompany } = useAuth();
  const [loading, setLoading] = useState(true);
  const [companyData, setCompanyData] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm();

  useEffect(() => {
    api
      .get('/recruiters/company')
      .then((res) => {
        const c = res.data.company;
        setCompanyData(c);
        if (c) {
          reset({
            name: c.name || '',
            industry: c.industry || '',
            location: c.location || '',
            website: c.website || '',
            description: c.description || '',
          });
        }
      })
      .finally(() => setLoading(false));
  }, [reset]);

  const onSubmit = async (data) => {
    setMessage('');
    setError('');
    try {
      const res = await api.put('/recruiters/company', data);
      setCompanyData(res.data.company);
      setCompany(res.data.company);
      setMessage('Company profile saved successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update company profile');
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setError('');
    setMessage('');
    try {
      const formData = new FormData();
      formData.append('logo', file);
      const res = await api.post('/recruiters/company/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setCompanyData(res.data.company);
      setCompany(res.data.company);
      setMessage('Company logo updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Logo upload failed');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  if (loading) return <LoadingSpinner label="Loading company profile..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Company Profile</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your organization details shown to students on job postings
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-fit rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            {companyData?.logo?.url ? (
              <img
                src={resolveFileUrl(companyData.logo.url)}
                alt={companyData.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <Building2 className="h-10 w-10 text-slate-400" />
            )}
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            {companyData?.name || 'Your Company'}
          </h2>
          <p className="text-xs text-slate-500">{companyData?.industry || 'Industry'}</p>

          <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            {uploadingLogo ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4 text-navy-700" />
            )}
            {uploadingLogo ? 'Uploading...' : 'Upload Company Logo'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleLogoUpload}
              className="hidden"
            />
          </label>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2"
        >
          {message && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {message}
            </div>
          )}
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Company Name *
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
                Industry
              </label>
              <input
                type="text"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('industry')}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Location
              </label>
              <input
                type="text"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('location')}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Website
              </label>
              <input
                type="url"
                placeholder="https://company.com"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('website')}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                rows={4}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...register('description')}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Company Profile
          </button>
        </form>
      </div>
    </div>
  );
}
