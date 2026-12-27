import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Boxes,
  ExternalLink,
  Globe,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquare,
  Package,
  RefreshCw,
  Shield,
  ShoppingBag,
  Users,
} from 'lucide-react';
import {
  canAccess,
  fetchAdminProfile,
  isAdminBackendConfigured,
  isSessionExpired,
  signInAdminWithPassword,
} from '../../lib/adminApi';
import {
  loadStoredSession,
  saveStoredSession,
  signOutSupabase,
  type SupabaseSession,
} from '../../lib/supabaseAuth';
import { AdminDashboardReportsView } from './AdminDashboardReportsView';
import { AdminProductsView } from './AdminProductsView';
import { AdminInventoryView } from './AdminInventoryView';
import { AdminOrdersView } from './AdminOrdersView';
import { AdminEnquiriesView } from './AdminEnquiriesView';
import { AdminCustomersView, AdminReturnsView } from './AdminCustomersReturnsView';
import { AdminWebsiteView } from './AdminWebsiteView';
import { AdminLogsView, AdminTeamView } from './AdminTeamLogsView';
import type { AdminPermissionKey, AdminSection, AdminUserProfile } from './AdminTypes';
import '../../styles/admin.css';

const NAV_ITEMS: Array<{
  id: AdminSection;
  label: string;
  icon: React.FC<{ size?: number; strokeWidth?: number }>;
  perm?: AdminPermissionKey;
  ownerOnly?: boolean;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products & Media', icon: Package, perm: 'products' },
  { id: 'inventory', label: 'Inventory', icon: Boxes, perm: 'inventory' },
  { id: 'orders', label: 'Orders', icon: ShoppingBag, perm: 'orders' },
  { id: 'enquiries', label: 'Enquiries', icon: MessageSquare, perm: 'orders' },
  { id: 'customers', label: 'Customers', icon: Users, perm: 'customers' },
  { id: 'returns', label: 'Returns', icon: RefreshCw, perm: 'returns' },
  { id: 'website', label: 'Website & Settings', icon: Globe, perm: 'website' },
  { id: 'reports', label: 'Reports', icon: BarChart3, perm: 'reports' },
  { id: 'team', label: 'Team & Roles', icon: Shield, ownerOnly: true },
  { id: 'logs', label: 'Activity Logs', icon: Activity, ownerOnly: true },
];

const VALID_SECTIONS = new Set<AdminSection>(NAV_ITEMS.map((item) => item.id));

function sectionFromPathname(pathname: string): AdminSection {
  const seg = pathname.replace(/^\/admin\/?/, '').split('/')[0]?.trim().toLowerCase() || 'dashboard';
  if (VALID_SECTIONS.has(seg as AdminSection)) return seg as AdminSection;
  return 'dashboard';
}

export function AdminPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const configured = isAdminBackendConfigured();
  const [session, setSession] = useState<SupabaseSession | null>(() => {
    if (!configured) return null;
    const stored = loadStoredSession();
    return stored && !isSessionExpired(stored) ? stored : null;
  });
  const [profile, setProfile] = useState<AdminUserProfile | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(Boolean(configured && session));
  const [section, setSection] = useState<AdminSection>(() => sectionFromPathname(location.pathname));
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);

  // Login form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    document.title = 'Admin Panel — RUHA BOUTIQUE';
  }, []);

  useEffect(() => {
    const next = sectionFromPathname(location.pathname);
    setSection(next);
  }, [location.pathname]);

  const notify = useCallback((msg: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ msg, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 5000);
  }, []);

  useEffect(() => {
    if (!configured || !session) {
      setProfile(null);
      setAuthChecking(false);
      return;
    }
    if (isSessionExpired(session)) {
      saveStoredSession(null);
      setSession(null);
      setProfile(null);
      setAuthChecking(false);
      setLoginError('Your session expired. Please sign in again.');
      return;
    }
    let active = true;
    fetchAdminProfile(session)
      .then((p) => {
        if (!active) return;
        if (p && (p.role === 'admin' || p.role === 'staff')) {
          setProfile(p);
        } else {
          saveStoredSession(null);
          setSession(null);
          setProfile(null);
          setLoginError('Access denied. This account does not have Owner or Staff admin permissions.');
        }
      })
      .catch(() => {
        if (!active) return;
        setProfile(null);
        setLoginError('Could not verify admin permissions. Please sign in again.');
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });
    return () => {
      active = false;
    };
  }, [configured, session]);

  const goToSection = (next: AdminSection) => {
    setSection(next);
    navigate(next === 'dashboard' ? '/admin' : `/admin/${next}`, { replace: false });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginBusy(true);
    const res = await signInAdminWithPassword(username, password);
    setLoginBusy(false);
    if (!res.ok || !res.session || !res.profile) {
      setLoginError(res.message);
      return;
    }
    saveStoredSession(res.session);
    setSession(res.session);
    setProfile(res.profile);
    setPassword('');
  };

  const handleSignOut = async () => {
    await signOutSupabase(session);
    setSession(null);
    setProfile(null);
    setLoginError('');
    navigate('/admin', { replace: true });
  };

  if (authChecking) {
    return (
      <div className="admin-shell" style={{ gridTemplateColumns: '1fr', placeItems: 'center', padding: '2rem' }}>
        <p className="prose-body">Verifying admin session &amp; permissions…</p>
      </div>
    );
  }

  if (!session || !profile) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--cream)', display: 'grid', placeItems: 'center', padding: '1.5rem' }}>
        <div className="admin-card" style={{ width: 'min(440px, 100%)', display: 'flex', flexDirection: 'column', gap: '1.15rem', padding: '2rem' }}>
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
            <p className="brand-mark__word" style={{ color: 'var(--espresso)', fontSize: '1.75rem' }}>RUHA</p>
            <p className="caption-meta" style={{ color: 'var(--champagne)' }}>Admin &amp; Operations Portal</p>
          </div>

          {!configured && (
            <div className="preview-notice-bar" style={{ fontSize: '0.74rem' }}>
              <Lock size={15} style={{ color: 'var(--champagne)', flexShrink: 0, marginTop: 2 }} />
              <p style={{ margin: 0 }}>
                <strong>Backend Configuration Required:</strong> Connect your Supabase project by
                setting public <code>VITE_SUPABASE_URL</code>, <code>VITE_SUPABASE_ANON_KEY</code>,
                and Worker URL <code>VITE_API_BASE_URL</code>. No demo bypass or service-role key
                exists in frontend code.
              </p>
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <label className="field-group">
              <span className="field-label">ADMIN USERNAME</span>
              <input
                className="field-input"
                type="text"
                required
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ruhaadmin"
              />
            </label>
            <label className="field-group">
              <span className="field-label">Password</span>
              <input
                className="field-input"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {loginError && (
              <div className="admin-toast admin-toast--err" role="alert">{loginError}</div>
            )}
            <button type="submit" disabled={loginBusy || !configured} className="btn btn-primary" style={{ width: '100%' }}>
              {loginBusy ? 'Signing In…' : 'Sign In to Admin Panel'}
            </button>
          </form>

          <Link to="/" style={{ textAlign: 'center', fontSize: '0.72rem', color: 'var(--umber)', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
            ← Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  const isSectionAllowed = (id: AdminSection): boolean => {
    const item = NAV_ITEMS.find((n) => n.id === id);
    if (!item) return false;
    if (item.ownerOnly) return profile.role === 'admin';
    if (item.perm) return canAccess(profile, item.perm);
    return true;
  };

  const allowedNav = NAV_ITEMS.filter((item) => isSectionAllowed(item.id));
  const activeSectionAllowed = isSectionAllowed(section);
  const activeTitle = NAV_ITEMS.find((n) => n.id === section)?.label || 'Dashboard';

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', letterSpacing: '0.2em', color: 'var(--ivory)' }}>RUHA</span>
          <span style={{ fontSize: '0.6rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--champagne-light)' }}>
            {profile.role === 'admin' ? 'Owner / Super Admin' : 'Staff Portal'}
          </span>
        </div>

        <nav className="admin-sidebar__nav" aria-label="Admin navigation">
          {allowedNav.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => goToSection(id)}
              className={`admin-nav-btn ${section === id ? 'admin-nav-btn--active' : ''}`}
            >
              <Icon size={16} strokeWidth={1.6} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', borderTop: '1px solid rgba(213, 186, 148, 0.2)', paddingTop: '0.85rem' }}>
          <Link to="/" className="admin-nav-btn" style={{ textDecoration: 'none' }}>
            <ExternalLink size={15} strokeWidth={1.5} />
            <span>View Storefront</span>
          </Link>
          <button type="button" onClick={() => void handleSignOut()} className="admin-nav-btn">
            <LogOut size={15} strokeWidth={1.5} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1 className="heading-lg" style={{ margin: 0 }}>{activeTitle}</h1>
            <p style={{ fontSize: '0.72rem', color: 'var(--umber)', margin: '0.15rem 0 0' }}>
              Signed in as {profile.email} ({profile.role}) · Supabase RLS Enforced
            </p>
          </div>
          <span className="admin-badge admin-badge--gold">Online Payment Only · COD Disabled</span>
        </header>

        <main className="admin-content">
          {toast && (
            <div className={`admin-toast ${toast.type === 'err' ? 'admin-toast--err' : 'admin-toast--ok'}`} role="status">
              {toast.msg}
            </div>
          )}

          {!activeSectionAllowed ? (
            <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'flex-start' }}>
              <h2 className="heading-md">Access Restricted</h2>
              <p className="prose-body" style={{ margin: 0 }}>
                Your staff account does not have permission to open <strong>{activeTitle}</strong>. Ask the Owner account to enable access if needed.
              </p>
              <button type="button" className="btn btn-outline" onClick={() => goToSection('dashboard')}>
                Return to Dashboard
              </button>
            </div>
          ) : (
            <>
              {section === 'dashboard' && <AdminDashboardReportsView session={session} profile={profile} onNotify={notify} mode="dashboard" />}
              {section === 'reports' && <AdminDashboardReportsView session={session} profile={profile} onNotify={notify} mode="reports" />}
              {section === 'products' && <AdminProductsView session={session} onNotify={notify} />}
              {section === 'inventory' && <AdminInventoryView session={session} onNotify={notify} />}
              {section === 'orders' && <AdminOrdersView session={session} onNotify={notify} />}
              {section === 'enquiries' && <AdminEnquiriesView session={session} onNotify={notify} />}
              {section === 'customers' && <AdminCustomersView session={session} onNotify={notify} />}
              {section === 'returns' && <AdminReturnsView session={session} onNotify={notify} />}
              {section === 'website' && <AdminWebsiteView session={session} onNotify={notify} />}
              {section === 'team' && <AdminTeamView session={session} onNotify={notify} />}
              {section === 'logs' && <AdminLogsView session={session} onNotify={notify} />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
