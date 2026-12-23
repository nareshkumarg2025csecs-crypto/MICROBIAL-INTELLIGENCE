import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, UserPlus, LogIn, AlertTriangle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchBootstrapStatus } from '../services/dataCenterApi';
import PageHeader from '../components/PageHeader';

export default function LoginPage() {
  const { user, login, register, logout } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [bootstrap, setBootstrap] = useState(null);
  const [form, setForm] = useState({ identifier: '', username: '', email: '', full_name: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBootstrapStatus()
      .then((res) => {
        setBootstrap(res);
        if (res.first_user_becomes_admin) setMode('register');
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const u = await login(form.identifier, form.password);
        navigate(u.role === 'admin' ? '/data-center' : '/explorer');
      } else {
        const u = await register({
          username: form.username,
          email: form.email,
          full_name: form.full_name,
          password: form.password,
        });
        navigate(u.role === 'admin' ? '/data-center' : '/explorer');
      }
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (user) {
    return (
      <div className="mx-auto max-w-lg space-y-6">
        <PageHeader eyebrow="Account" title="Signed In" description="Your active session and platform role." />
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-bold text-[#0F2942]">{user.full_name || user.username}</p>
              <p className="text-xs text-slate-500">{user.email} · @{user.username}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${user.role === 'admin' ? 'bg-[#0F2942] text-teal-300' : 'bg-teal-50 text-teal-800 ring-1 ring-teal-200'}`}>
              {user.role.toUpperCase()}
            </span>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <button type="button" onClick={() => navigate('/explorer')} className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700">
              Open Microorganism Explorer
            </button>
            {user.role === 'admin' && (
              <button type="button" onClick={() => navigate('/data-center')} className="rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A5C]">
                Open Data Center
              </button>
            )}
            <button type="button" onClick={logout} className="ml-auto rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <PageHeader
        eyebrow="Access Control"
        title={mode === 'login' ? 'Sign In' : 'Create Account'}
        description="Role-based authentication protects data imports, sync schedules, and audit logs (Admin) while researchers can search and export permitted data."
      />

      {bootstrap?.first_user_becomes_admin && (
        <div className="flex items-start gap-2.5 rounded-lg border border-teal-200 bg-teal-50 p-3.5 text-xs text-teal-950">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
          <p>
            <strong>First-run setup:</strong> No accounts exist yet. The first account registered will automatically be granted the <strong>Administrator</strong> role. Subsequent registrations receive the <strong>Researcher</strong> role.
          </p>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,41,66,0.03)]">
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold ${mode === 'login' ? 'bg-white text-[#0F2942] shadow-sm' : 'text-slate-600'}`}
          >
            <LogIn className="h-3.5 w-3.5" /> Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold ${mode === 'register' ? 'bg-white text-[#0F2942] shadow-sm' : 'text-slate-600'}`}
          >
            <UserPlus className="h-3.5 w-3.5" /> Register
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'login' ? (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Username or Email</label>
              <input
                required
                type="text"
                value={form.identifier}
                onChange={(e) => setForm({ ...form, identifier: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:bg-white focus:outline-none"
                placeholder="admin or you@institution.org"
              />
            </div>
          ) : (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Username</label>
                <input
                  required
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:bg-white focus:outline-none"
                  placeholder="e.g. dr_sharma"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:bg-white focus:outline-none"
                  placeholder="you@institution.org"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name</label>
                <input
                  type="text"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:bg-white focus:outline-none"
                  placeholder="Optional"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Password</label>
            <input
              required
              type="password"
              minLength={mode === 'register' ? 8 : 1}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-teal-500 focus:bg-white focus:outline-none"
              placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Your password'}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2942] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163A5C] disabled:opacity-50"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4 text-teal-300" />}
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
