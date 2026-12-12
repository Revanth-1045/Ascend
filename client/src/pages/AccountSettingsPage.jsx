import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircle2, KeyRound, Loader2, UserCog } from 'lucide-react';
import api, { setAccessToken } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AccountSettingsPage() {
  const { user, setUser } = useAuth();
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  const {
    register: regProfile,
    handleSubmit: handleProfileSubmit,
    formState: { isSubmitting: savingProfile },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      bio: user?.bio || '',
    },
  });

  const {
    register: regPw,
    handleSubmit: handlePwSubmit,
    reset: resetPw,
    formState: { isSubmitting: savingPw },
  } = useForm();

  const onSaveProfile = async (data) => {
    setProfileMsg('');
    setProfileErr('');
    try {
      const res = await api.put('/auth/profile', data);
      setUser(res.data.user);
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileErr(err.response?.data?.message || 'Failed to update profile');
    }
  };

  const onChangePassword = async (data) => {
    setPwMsg('');
    setPwErr('');
    if (data.newPassword !== data.confirmPassword) {
      setPwErr('New passwords do not match');
      return;
    }
    try {
      const res = await api.put('/auth/change-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      if (res.data.accessToken) {
        setAccessToken(res.data.accessToken);
      }
      setPwMsg('Password changed successfully.');
      resetPw();
    } catch (err) {
      setPwErr(err.response?.data?.message || 'Failed to change password');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Account & Security</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your basic account details and password
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2.5">
            <UserCog className="h-5 w-5 text-navy-700" />
            <h2 className="text-base font-semibold text-slate-900">Account Details</h2>
          </div>

          {profileMsg && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {profileMsg}
            </div>
          )}
          {profileErr && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {profileErr}
            </div>
          )}

          <form onSubmit={handleProfileSubmit(onSaveProfile)} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...regProfile('name', { required: true })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Email
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Phone
              </label>
              <input
                type="text"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...regProfile('phone')}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Bio / Title
              </label>
              <textarea
                rows={3}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...regProfile('bio')}
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-60"
            >
              {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Changes
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-navy-700" />
            <h2 className="text-base font-semibold text-slate-900">Change Password</h2>
          </div>

          {pwMsg && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {pwMsg}
            </div>
          )}
          {pwErr && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {pwErr}
            </div>
          )}

          <form onSubmit={handlePwSubmit(onChangePassword)} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Current Password
              </label>
              <input
                type="password"
                required
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...regPw('currentPassword', { required: true })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...regPw('newPassword', { required: true, minLength: 6 })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
                {...regPw('confirmPassword', { required: true, minLength: 6 })}
              />
            </div>
            <button
              type="submit"
              disabled={savingPw}
              className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-60"
            >
              {savingPw && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
