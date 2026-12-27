import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  LogOut,
  Mail,
  Package,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchMyOrders,
  fetchMyReturnRequests,
  submitReturnRequest,
} from '../lib/supabaseAuth';
import { formatPriceMinor } from '../lib/commerce';
import type { CustomerOrderSummary, ReturnRequestRecord } from '../types/commerce';
import { STANDARD_GARMENT_SIZES } from '../types/commerce';
import { PageTransition } from '../components/MotionPrimitives';

export function AccountPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '';
  const { authConfigured, session, profile, isAuthenticated, loading, requestEmailOtp, verifyOtp, signOut } = useAuth();

  // Registration / Sign-In state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // Authenticated orders & returns
  const [orders, setOrders] = useState<CustomerOrderSummary[]>([]);
  const [returns, setReturns] = useState<ReturnRequestRecord[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [requestType, setRequestType] = useState<'return' | 'exchange'>('exchange');
  const [requestedSize, setRequestedSize] = useState('');
  const [returnReason, setReturnReason] = useState('');
  const [returnFeedback, setReturnFeedback] = useState('');

  useEffect(() => {
    document.title = 'My Account — RUHA BOUTIQUE';
  }, []);

  useEffect(() => {
    if (!session) {
      setOrders([]);
      setReturns([]);
      return;
    }
    let active = true;
    Promise.all([fetchMyOrders(session), fetchMyReturnRequests(session)]).then(
      ([ord, ret]) => {
        if (!active) return;
        setOrders(ord);
        setReturns(ret);
        if (ord[0]?.id) setSelectedOrderId(ord[0].id);
      },
    );
    return () => {
      active = false;
    };
  }, [session]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const phoneDigits = phone.replace(/\D/g, '');
    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address for OTP verification.');
      return;
    }
    if (phoneDigits.length < 7 || phoneDigits.length > 16) {
      setErrorMsg('Please enter a valid mobile number (7–16 digits with country code).');
      return;
    }

    setBusy(true);
    const res = await requestEmailOtp(cleanEmail, fullName, phone);
    setBusy(false);

    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    setStep('otp');
    setInfoMsg(res.message);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (otpToken.trim().length < 6) {
      setErrorMsg('Please enter the 6-digit OTP code sent to your email.');
      return;
    }

    setBusy(true);
    const res = await verifyOtp(email, otpToken, fullName, phone);
    setBusy(false);

    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }

    if (redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')) {
      navigate(redirectTo);
    }
  };

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setReturnFeedback('');
    if (!selectedOrderId) {
      setReturnFeedback('Please select an order.');
      return;
    }
    if (returnReason.trim().length < 5) {
      setReturnFeedback('Please provide a brief reason for your return or exchange request.');
      return;
    }
    setBusy(true);
    const res = await submitReturnRequest(session, {
      orderId: selectedOrderId,
      requestType,
      requestedSize: requestType === 'exchange' ? requestedSize : undefined,
      reason: returnReason,
    });
    setBusy(false);
    setReturnFeedback(res.message);
    if (res.ok) {
      setReturnReason('');
      setRequestedSize('');
      const refreshed = await fetchMyReturnRequests(session);
      setReturns(refreshed);
    }
  };

  return (
    <PageTransition>
      <section className="section-compact surface-ivory">
        <div className="container" style={{ maxWidth: '960px' }}>
          <div style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <p className="eyebrow eyebrow--dark">Customer Account</p>
            <h1 className="heading-xl">
              {isAuthenticated ? 'Your Account & Orders' : 'Sign In / Register'}
            </h1>
            <p className="prose-body" style={{ maxWidth: '58ch' }}>
              {isAuthenticated
                ? 'Manage your verified contact details, track orders, and submit return or exchange requests.'
                : 'Register or sign in with Email OTP verification and your mobile number before placing an online order.'}
            </p>
          </div>

          {loading ? (
            <p className="prose-body">Checking account session…</p>
          ) : isAuthenticated && profile ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              {/* Profile Card */}
              <div
                style={{
                  backgroundColor: 'var(--cream)',
                  border: '1px solid var(--cream-deep)',
                  padding: '1.5rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <p className="heading-md" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <User size={18} strokeWidth={1.5} />
                    <span>{profile.fullName || 'RUHA Client'}</span>
                  </p>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--espresso-soft)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
                    <Mail size={13} /> {profile.email}
                    {profile.emailVerifiedAt && (
                      <span style={{ color: 'var(--success)', display: 'inline-flex', alignItems: 'center', gap: '0.2rem', fontWeight: 500 }}>
                        <CheckCircle2 size={12} /> Verified
                      </span>
                    )}
                  </p>
                  {profile.phone && (
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--espresso-soft)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
                      <Phone size={13} /> {profile.phone}
                    </p>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <Link to="/checkout" className="btn btn-primary" style={{ minHeight: 40 }}>
                    Go to Checkout
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      void signOut();
                    }}
                    className="btn btn-outline"
                    style={{ minHeight: 40 }}
                  >
                    <LogOut size={14} /> <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {/* Orders */}
              <div style={{ borderTop: '1px solid var(--cream-deep)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h2 className="heading-md" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Package size={18} strokeWidth={1.5} /> My Orders ({orders.length})
                </h2>

                {orders.length === 0 ? (
                  <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
                    You have no completed online orders yet.{' '}
                    <Link to="/collections" style={{ color: 'var(--wine)', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
                      Explore collections
                    </Link>
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                    {orders.map((ord) => (
                      <div
                        key={ord.id}
                        style={{
                          backgroundColor: 'var(--ivory-elevated)',
                          border: '1px solid var(--cream-deep)',
                          padding: '1.1rem',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.55rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                          <strong style={{ fontSize: '0.88rem', color: 'var(--espresso)' }}>
                            Order {ord.orderNumber}
                          </strong>
                          <span className="caption-meta" style={{ fontSize: '0.62rem', color: 'var(--champagne)' }}>
                            {ord.status} · Payment: {ord.paymentStatus}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.78rem', color: 'var(--umber)', margin: 0 }}>
                          {ord.items.map((it) => `${it.productName}${it.sizeLabel ? ` (${it.sizeLabel})` : ''} × ${it.quantity}`).join(' · ')}
                        </p>
                        <p style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--espresso)', margin: 0 }}>
                          Total: {formatPriceMinor(ord.totalMinor, ord.currencyCode)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Order-linked Return / Exchange Requests */}
              <div style={{ borderTop: '1px solid var(--cream-deep)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <h2 className="heading-md" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <RefreshCw size={18} strokeWidth={1.5} /> Return &amp; Exchange Requests
                  </h2>
                  <Link
                    to="/shipping-and-returns"
                    style={{ fontSize: '0.7rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--wine)', textDecoration: 'underline', textUnderlineOffset: '3px' }}
                  >
                    View Policy
                  </Link>
                </div>

                {orders.length > 0 ? (
                  <form
                    onSubmit={handleSubmitReturn}
                    style={{
                      backgroundColor: 'var(--cream)',
                      border: '1px solid var(--cream-deep)',
                      padding: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.85rem',
                    }}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem' }}>
                      <label className="field-group">
                        <span className="field-label">Select Order</span>
                        <select
                          className="field-select"
                          value={selectedOrderId}
                          onChange={(e) => setSelectedOrderId(e.target.value)}
                        >
                          {orders.map((o) => (
                            <option key={o.id} value={o.id}>{o.orderNumber}</option>
                          ))}
                        </select>
                      </label>
                      <label className="field-group">
                        <span className="field-label">Request Type</span>
                        <select
                          className="field-select"
                          value={requestType}
                          onChange={(e) => setRequestType(e.target.value as 'return' | 'exchange')}
                        >
                          <option value="exchange">Size / Item Exchange</option>
                          <option value="return">Return Request</option>
                        </select>
                      </label>
                      {requestType === 'exchange' && (
                        <label className="field-group">
                          <span className="field-label">Requested Size</span>
                          <select
                            className="field-select"
                            value={requestedSize}
                            onChange={(e) => setRequestedSize(e.target.value)}
                          >
                            <option value="">Select size</option>
                            {STANDARD_GARMENT_SIZES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                            <option value="Free Size">Free Size</option>
                          </select>
                        </label>
                      )}
                    </div>

                    <label className="field-group">
                      <span className="field-label">Reason</span>
                      <textarea
                        className="field-input"
                        rows={2}
                        required
                        value={returnReason}
                        onChange={(e) => setReturnReason(e.target.value)}
                        placeholder="Describe fit issue, damage, or reason for return/exchange"
                      />
                    </label>

                    {returnFeedback && (
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--wine)', margin: 0 }}>{returnFeedback}</p>
                    )}

                    <button type="submit" disabled={busy} className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
                      {busy ? 'Submitting…' : 'Submit Request'}
                    </button>
                  </form>
                ) : (
                  <p className="prose-body" style={{ fontSize: 'var(--text-xs)' }}>
                    Return and exchange requests are linked directly to your verified orders and
                    become available here once an order is placed.
                  </p>
                )}

                {returns.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {returns.map((rr) => (
                      <div
                        key={rr.id}
                        style={{
                          border: '1px solid var(--cream-deep)',
                          padding: '0.85rem 1rem',
                          fontSize: '0.78rem',
                          color: 'var(--espresso-soft)',
                        }}
                      >
                        <strong>{rr.requestNumber}</strong> — {rr.requestType} · Status: <em>{rr.status}</em>
                        {rr.requestedSize ? ` · Requested size: ${rr.requestedSize}` : ''}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div
              style={{
                maxWidth: '520px',
                backgroundColor: 'var(--cream)',
                border: '1px solid var(--cream-deep)',
                padding: 'clamp(1.5rem, 4vw, 2.25rem)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.1rem',
              }}
            >
              {!authConfigured && (
                <div className="preview-notice-bar">
                  <ShieldCheck size={16} style={{ color: 'var(--champagne)', flexShrink: 0, marginTop: 2 }} />
                  <p style={{ fontSize: 'var(--text-xs)', margin: 0 }}>
                    <strong>Supabase Auth Pending Connection:</strong> Email OTP registration and
                    login are wired to Supabase Auth and activate once your project URL and public
                    anon key are connected. No fake accounts are created here.
                  </p>
                </div>
              )}

              {step === 'details' ? (
                <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <label className="field-group">
                    <span className="field-label">Full Name *</span>
                    <input
                      className="field-input"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                    />
                  </label>
                  <label className="field-group">
                    <span className="field-label">Email Address (Verified via OTP) *</span>
                    <input
                      className="field-input"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </label>
                  <label className="field-group">
                    <span className="field-label">Mobile / WhatsApp Number *</span>
                    <input
                      className="field-input"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                    />
                  </label>

                  {errorMsg && (
                    <div className="preview-notice-bar" role="alert" style={{ borderColor: 'var(--error)' }}>
                      <AlertCircle size={15} style={{ color: 'var(--error)', flexShrink: 0 }} />
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--error)', margin: 0 }}>{errorMsg}</p>
                    </div>
                  )}

                  <button type="submit" disabled={busy || !authConfigured} className="btn btn-primary" style={{ width: '100%' }}>
                    {busy ? 'Sending OTP…' : 'Send Email Verification OTP'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  {infoMsg && (
                    <div className="preview-notice-bar">
                      <Mail size={15} style={{ color: 'var(--champagne)', flexShrink: 0 }} />
                      <p style={{ fontSize: 'var(--text-xs)', margin: 0 }}>{infoMsg}</p>
                    </div>
                  )}

                  <label className="field-group">
                    <span className="field-label">6-Digit Email OTP *</span>
                    <input
                      className="field-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      maxLength={8}
                      value={otpToken}
                      onChange={(e) => setOtpToken(e.target.value)}
                      placeholder="Enter OTP code"
                    />
                  </label>

                  {errorMsg && (
                    <div className="preview-notice-bar" role="alert" style={{ borderColor: 'var(--error)' }}>
                      <AlertCircle size={15} style={{ color: 'var(--error)', flexShrink: 0 }} />
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--error)', margin: 0 }}>{errorMsg}</p>
                    </div>
                  )}

                  <button type="submit" disabled={busy} className="btn btn-primary" style={{ width: '100%' }}>
                    {busy ? 'Verifying…' : 'Verify Email & Continue'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('details');
                      setErrorMsg('');
                      setInfoMsg('');
                    }}
                    className="btn btn-outline"
                    style={{ width: '100%' }}
                  >
                    Change Email / Details
                  </button>
                </form>
              )}

              <p style={{ fontSize: '0.68rem', color: 'var(--umber)', lineHeight: 1.5, margin: 0 }}>
                Your email address and mobile number are stored securely in Supabase and used only
                for order confirmation, dispatch updates, and return/exchange support.
              </p>
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
