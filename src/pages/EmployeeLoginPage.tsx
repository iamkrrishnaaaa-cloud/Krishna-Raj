import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function EmployeeLoginPage() {
  useDocumentTitle(
    'Employee Portal Login – Property Group Buying',
    'Authorized staff portal with email OTP verification.'
  );

  const { employeeToken, employeeStartLogin, employeeVerifyOtp, employeeResendOtp } = useAppContext();
  const navigate = useNavigate();

  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [otpSentTo, setOtpSentTo] = useState('info@propertygroupbuying.com');
  const [employeeName, setEmployeeName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  if (employeeToken) {
    return <Navigate to="/employee" replace />;
  }

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setInfoMessage('');

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter your assigned employee email address.');
      return;
    }
    if (!password) {
      setError('Please enter your employee password.');
      return;
    }

    setSubmitting(true);
    try {
      const challenge = await employeeStartLogin(trimmedEmail, password);
      setChallengeToken(challenge.challengeToken);
      setOtpSentTo(challenge.otpSentTo);
      setEmployeeName(challenge.employeeName);
      setOtp('');
      setStep('otp');
      setInfoMessage(
        `A 6-digit verification OTP has been sent to ${challenge.otpSentTo}. Please enter it below within 10 minutes.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify employee credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setInfoMessage('');

    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError('Please enter the 6-digit numeric OTP sent to info@propertygroupbuying.com.');
      return;
    }

    setSubmitting(true);
    try {
      await employeeVerifyOtp(challengeToken, cleanOtp);
      navigate('/employee', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired verification OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resending || submitting || !challengeToken) return;
    setError('');
    setInfoMessage('');
    setResending(true);
    try {
      const result = await employeeResendOtp(challengeToken);
      setOtpSentTo(result.otpSentTo);
      setInfoMessage(`A fresh 6-digit verification OTP has been sent to ${result.otpSentTo}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to resend OTP right now.');
    } finally {
      setResending(false);
    }
  };

  return (
    <main className="py-14 lg:py-20 bg-[#F8F7FF] min-h-[78vh] flex items-center">
      <div className="mx-auto w-full max-w-md px-4">
        <div className="glass-surface p-6 sm:p-8 shadow-[0_24px_60px_-18px_rgba(33,22,92,0.22)]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-gradient text-white shadow-sm">
              <BadgeCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7048E8]">
                Authorized Staff Portal
              </p>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#21165C]">
                {step === 'credentials' ? 'Employee Login' : 'Verify Login OTP'}
              </h1>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#666579]">
            {step === 'credentials'
              ? 'Sign in with the credentials assigned by your Administrator. Every login requires a live 6-digit OTP verification sent to info@propertygroupbuying.com.'
              : `Welcome, ${employeeName}. Enter the 6-digit verification OTP dispatched to ${otpSentTo}.`}
          </p>

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#7048E8]/25 bg-[#F7F5FF] px-3.5 py-2.5 text-xs text-[#35208F]">
              <Mail className="h-4 w-4 shrink-0 mt-0.5 text-[#7048E8]" />
              <span>{infoMessage}</span>
            </div>
          )}

          {step === 'credentials' ? (
            <form onSubmit={handleCredentialsSubmit} className="mt-5 space-y-4" noValidate>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  Employee Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@propertygroupbuying.com"
                  className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your employee password"
                  className="w-full min-h-[44px] rounded-xl border border-[#EAE8F2] bg-white px-3.5 py-2 text-sm text-[#17162B] focus:border-[#7048E8] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-purple-gradient py-2.5 text-sm font-semibold text-white hover:opacity-95 shadow-sm cursor-pointer disabled:opacity-60"
              >
                <Mail className="h-4 w-4" />
                <span>{submitting ? 'Sending OTP...' : 'Continue & Send OTP'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleOtpSubmit} className="mt-5 space-y-4" noValidate>
              <div>
                <label className="block text-xs font-semibold text-[#17162B] mb-1">
                  6-Digit Verification OTP *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  className="w-full min-h-[48px] rounded-xl border border-[#EAE8F2] bg-white px-4 py-2 text-center font-mono text-xl font-bold tracking-[0.35em] text-[#21165C] focus:border-[#7048E8] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-purple-gradient py-2.5 text-sm font-semibold text-white hover:opacity-95 shadow-sm cursor-pointer disabled:opacity-60"
              >
                <Lock className="h-4 w-4" />
                <span>{submitting ? 'Verifying OTP...' : 'Verify OTP & Sign In'}</span>
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep('credentials');
                    setOtp('');
                    setChallengeToken('');
                    setError('');
                    setInfoMessage('');
                  }}
                  className="inline-flex items-center gap-1 font-medium text-[#666579] hover:text-[#35208F] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Login</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleResendOtp()}
                  disabled={resending}
                  className="inline-flex items-center gap-1 font-semibold text-[#35208F] hover:text-[#7048E8] cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
                  <span>{resending ? 'Sending...' : 'Resend OTP'}</span>
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-[#EAE8F2] flex items-center justify-between text-xs text-[#666579]">
            <Link to="/" className="hover:text-[#35208F] transition-colors">
              ← Back to Website
            </Link>
            <Link to="/admin/login" className="inline-flex items-center gap-1 hover:text-[#35208F] transition-colors">
              <KeyRound className="h-3.5 w-3.5 text-[#7048E8]" />
              <span>Admin Login</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
