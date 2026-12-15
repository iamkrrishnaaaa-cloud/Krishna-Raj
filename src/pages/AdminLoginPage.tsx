import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function AdminLoginPage() {
  useDocumentTitle(
    'Secure Admin Login – Property Group Buying',
    'Private administrator authentication portal.'
  );

  const {
    adminToken,
    adminLoginWithPassword,
    adminSetupFirstRun,
    adminLoginWithGoogle,
  } = useAppContext();
  const navigate = useNavigate();

  const [needsSetup, setNeedsSetup] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setNeedsSetup(Boolean(data.needsSetup));
        setEnvConfigured(Boolean(data.envConfigured));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (adminToken) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (needsSetup) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError('Please enter a valid administrator email.');
        return;
      }
      if (password.length < 8) {
        setError('Admin password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        await adminSetupFirstRun(email.trim(), password);
        navigate('/admin', { replace: true });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to complete admin setup.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!password) {
      setError('Administrator password or access key is required.');
      return;
    }
    setSubmitting(true);
    try {
      await adminLoginWithPassword(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid administrator credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAdmin = async () => {
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      await adminLoginWithGoogle();
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Google Admin sign-in was rejected or cancelled.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="py-14 lg:py-20 bg-[#F8F7FF] min-h-[78vh] flex items-center">
      <div className="mx-auto w-full max-w-md px-4">
        <div className="glass-surface p-6 sm:p-8 shadow-[0_24px_60px_-18px_rgba(33,22,92,0.22)]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-gradient text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7048E8]">
                Private Access Only
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#21165C]">
                {needsSetup ? 'Claim Admin Account' : 'Administrator Login'}
              </h1>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#666579]">
            {needsSetup
              ? 'First-run security setup: create your private administrator email and password. Once claimed, this setup form locks permanently.'
              : 'Sign in using your authorized Administrator credentials or verified owner Google account.'}
          </p>

          {!statusLoading && (
            <>
              <button
                type="button"
                onClick={() => void handleGoogleAdmin()}
                disabled={submitting}
                className="mt-5 flex w-full min-h-[44px] items-center justify-center gap-2.5 rounded-xl border border-[#EAE8F2] bg-white px-4 py-2.5 text-sm font-semibold text-[#17162B] hover:bg-[#F7F5FF] cursor-pointer disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4 text-[#7048E8]" />
                <span>Sign In with Authorized Google Account</span>
              </button>

              <div className="my-4 flex items-center gap-3 text-[11px] uppercase tracking-wider text-[#85839A]">
                <div className="h-px flex-1 bg-[#EAE8F2]" />
                <span>or admin credentials</span>
                <div className="h-px flex-1 bg-[#EAE8F2]" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">
                    Administrator Email {envConfigured ? '(Optional if Access Key set)' : '*'}
                  </label>
                  <input
                    type="email"
                    required={!envConfigured}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@propertygroupbuying.com"
                    className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#17162B] mb-1">
                    {envConfigured ? 'Admin Access Key / Password *' : 'Admin Password *'}
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={needsSetup ? 'Minimum 8 characters' : 'Enter administrator password'}
                    className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                  />
                </div>

                {needsSetup && (
                  <div>
                    <label className="block text-xs font-semibold text-[#17162B] mb-1">
                      Confirm Admin Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-purple-gradient py-2.5 text-sm font-semibold text-white hover:opacity-95 shadow-sm cursor-pointer disabled:opacity-60"
                >
                  <Lock className="h-4 w-4" />
                  <span>
                    {submitting
                      ? 'Verifying...'
                      : needsSetup
                        ? 'Claim & Open Admin Dashboard'
                        : 'Unlock Admin Dashboard'}
                  </span>
                </button>
              </form>
            </>
          )}

          <div className="mt-5 pt-4 border-t border-[#EAE8F2] text-center">
            <Link
              to="/employee/login"
              className="text-xs font-medium text-[#666579] hover:text-[#35208F] underline underline-offset-4"
            >
              Staff Member? Employee OTP Login →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
