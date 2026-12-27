import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';
import {
  isPasswordRecoveryConfigured,
  resolveRecoverySession,
  updatePasswordWithRecoverySession,
  validateNewPassword,
  type RecoverySession,
} from '../lib/passwordRecovery';
import '../styles/admin.css';

type PageStatus = 'verifying' | 'ready' | 'invalid' | 'success';

export function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const configured = isPasswordRecoveryConfigured();

  const [status, setStatus] = useState<PageStatus>('verifying');
  const [recoverySession, setRecoverySession] = useState<RecoverySession | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = 'Reset Password — RUHA BOUTIQUE';
  }, []);

  useEffect(() => {
    let active = true;
    resolveRecoverySession(location.search, location.hash).then((res) => {
      if (!active) return;
      if (res.ok) {
        setRecoverySession(res.session);
        setStatus('ready');
      } else {
        setRecoverySession(null);
        setErrorMessage(res.message);
        setStatus('invalid');
      }
    });
    return () => {
      active = false;
    };
  }, [location.search, location.hash]);

  useEffect(() => {
    if (status !== 'success') return;
    const timer = window.setTimeout(() => {
      navigate('/admin', { replace: true });
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [status, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    const validation = validateNewPassword(newPassword, confirmPassword);
    if (!validation.ok) {
      setErrorMessage(validation.message);
      return;
    }
    if (!recoverySession) {
      setStatus('invalid');
      setErrorMessage('Your password reset session has expired. Please request a new recovery email.');
      return;
    }
    setBusy(true);
    const res = await updatePasswordWithRecoverySession(recoverySession, newPassword);
    setBusy(false);
    if (!res.ok) {
      setErrorMessage(res.message);
      if (/expired|invalid/i.test(res.message)) {
        setRecoverySession(null);
        setStatus('invalid');
      }
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    setRecoverySession(null);
    setSuccessMessage(res.message);
    setStatus('success');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--cream)',
        display: 'grid',
        placeItems: 'center',
        padding: '1.5rem',
      }}
    >
      <div
        className="admin-card"
        style={{
          width: 'min(440px, 100%)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.15rem',
          padding: '2rem',
        }}
      >
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
          <p className="brand-mark__word" style={{ color: 'var(--espresso)', fontSize: '1.75rem' }}>
            RUHA
          </p>
          <p className="caption-meta" style={{ color: 'var(--champagne)' }}>
            Set New Password
          </p>
        </div>

        {!configured && (
          <div className="preview-notice-bar" style={{ fontSize: '0.74rem' }}>
            <Lock size={15} style={{ color: 'var(--champagne)', flexShrink: 0, marginTop: 2 }} />
            <p style={{ margin: 0 }}>
              Supabase Authentication is not configured in this environment.
            </p>
          </div>
        )}

        {status === 'verifying' && (
          <p className="prose-body" style={{ textAlign: 'center', margin: '0.5rem 0' }}>
            Verifying your password reset link…
          </p>
        )}

        {status === 'invalid' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div
              className="admin-toast admin-toast--err"
              role="alert"
              style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{errorMessage || 'This password reset link is invalid or has expired.'}</span>
            </div>
            <Link to="/admin" className="btn btn-primary" style={{ width: '100%', textAlign: 'center' }}>
              Go to Admin Login
            </Link>
          </div>
        )}

        {status === 'success' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div
              className="admin-toast admin-toast--ok"
              role="status"
              style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}
            >
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                {successMessage || 'Password updated successfully.'} Sign in with username{' '}
                <strong>ruhaadmin</strong> and your new password.
              </span>
            </div>
            <Link to="/admin" className="btn btn-primary" style={{ width: '100%', textAlign: 'center' }}>
              Continue to Admin Login
            </Link>
          </div>
        )}

        {status === 'ready' && (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <p className="prose-body" style={{ fontSize: 'var(--text-xs)', margin: 0, textAlign: 'center' }}>
              Enter and confirm your new password (at least 8 characters).
            </p>

            <label className="field-group">
              <span className="field-label">New Password</span>
              <div style={{ position: 'relative' }}>
                <input
                  className="field-input"
                  type={showNew ? 'text' : 'password'}
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  style={{ width: '100%', paddingRight: '2.5rem' }}
                />
                <button
                  type="button"
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  onClick={() => setShowNew((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: '0.6rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--umber)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '0.25rem',
                  }}
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <label className="field-group">
              <span className="field-label">Confirm Password</span>
              <div style={{ position: 'relative' }}>
                <input
                  className="field-input"
                  type={showConfirm ? 'text' : 'password'}
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={{ width: '100%', paddingRight: '2.5rem' }}
                />
                <button
                  type="button"
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  onClick={() => setShowConfirm((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: '0.6rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--umber)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '0.25rem',
                  }}
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {errorMessage && (
              <div className="admin-toast admin-toast--err" role="alert">
                {errorMessage}
              </div>
            )}

            <button type="submit" disabled={busy} className="btn btn-primary" style={{ width: '100%' }}>
              {busy ? 'Updating Password…' : 'Update Password'}
            </button>
          </form>
        )}

        <Link
          to="/"
          style={{
            textAlign: 'center',
            fontSize: '0.72rem',
            color: 'var(--umber)',
            textDecoration: 'underline',
            textUnderlineOffset: '3px',
          }}
        >
          ← Return to Storefront
        </Link>
      </div>
    </div>
  );
}
