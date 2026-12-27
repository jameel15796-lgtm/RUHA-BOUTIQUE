import { useCallback, useEffect, useState } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import type { SupabaseSession } from '../../lib/supabaseAuth';
import {
  fetchAdminProfiles,
  fetchAuditLogs,
  updateStaffAccess,
} from '../../lib/adminApi';
import {
  ALL_ADMIN_PERMISSIONS,
  type AdminAuditLogRow,
  type AdminCustomerRow,
  type AdminRole,
} from './AdminTypes';

export function AdminTeamView({
  session,
  onNotify,
}: {
  session: SupabaseSession;
  onNotify: (msg: string, type?: 'ok' | 'err') => void;
}) {
  const [profiles, setProfiles] = useState<AdminCustomerRow[]>([]);
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setProfiles(await fetchAdminProfiles(session, 'all', search));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Owner access required to manage team.';
      setError(msg);
      onNotify(msg, 'err');
    } finally {
      setLoading(false);
    }
  }, [session, search, onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="admin-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={18} style={{ color: 'var(--champagne)' }} />
          <h2 className="heading-md" style={{ margin: 0 }}>Owner &amp; Staff Permissions</h2>
        </div>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--umber)' }} />
          <input
            className="field-input"
            style={{ paddingLeft: 32, minHeight: 38, width: 220 }}
            placeholder="Search accounts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <p style={{ fontSize: '0.78rem', color: 'var(--umber)', margin: 0 }}>
        Owner / Super Admin accounts have full access. Assign restricted Staff permissions per module below (strictly enforced by Supabase RLS).
      </p>
      {error && <div className="admin-toast admin-toast--err" role="alert">{error}</div>}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Account</th><th>Role</th><th>Staff Permissions</th></tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={3} style={{ padding: '2rem', textAlign: 'center' }}>Loading accounts…</td></tr>
            ) : profiles.length === 0 ? (
              <tr><td colSpan={3} style={{ padding: '2rem', textAlign: 'center', color: 'var(--umber)' }}>No accounts found.</td></tr>
            ) : (
              profiles.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.full_name || '—'}</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>{p.email}</div>
                  </td>
                  <td>
                    <select
                      className="field-select"
                      style={{ minHeight: 34, fontSize: '0.72rem', width: 130 }}
                      value={p.role}
                      disabled={p.id === session.userId || busyId === p.id}
                      onChange={async (e) => {
                        setBusyId(p.id);
                        try {
                          await updateStaffAccess(session, p.id, e.target.value as AdminRole, p.permissions || {});
                          onNotify(`Updated role for ${p.email}.`, 'ok');
                          await load();
                        } catch (err) {
                          onNotify(err instanceof Error ? err.message : 'Role update failed.', 'err');
                        } finally {
                          setBusyId(null);
                        }
                      }}
                    >
                      <option value="user">Customer</option>
                      <option value="staff">Staff</option>
                      <option value="admin">Owner (Admin)</option>
                    </select>
                  </td>
                  <td>
                    {p.role === 'admin' ? (
                      <span className="admin-badge admin-badge--green">Full Access</span>
                    ) : p.role === 'user' ? (
                      <span style={{ fontSize: '0.7rem', color: 'var(--umber)' }}>Storefront only</span>
                    ) : (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem 0.75rem', fontSize: '0.7rem' }}>
                        {ALL_ADMIN_PERMISSIONS.map((perm) => (
                          <label key={perm.key} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                            <input
                              type="checkbox"
                              disabled={busyId === p.id}
                              checked={Boolean(p.permissions?.[perm.key])}
                              onChange={async (e) => {
                                const nextPerms = { ...(p.permissions || {}), [perm.key]: e.target.checked };
                                setBusyId(p.id);
                                try {
                                  await updateStaffAccess(session, p.id, p.role, nextPerms);
                                  onNotify('Staff permissions updated.', 'ok');
                                  await load();
                                } catch (err) {
                                  onNotify(err instanceof Error ? err.message : 'Update failed.', 'err');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                            />
                            {perm.label}
                          </label>
                        ))}
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminLogsView({
  session,
  onNotify,
}: {
  session: SupabaseSession;
  onNotify: (msg: string, type?: 'ok' | 'err') => void;
}) {
  const [logs, setLogs] = useState<AdminAuditLogRow[]>([]);
  const [actorMap, setActorMap] = useState<Map<string, string>>(new Map());
  const [entityFilter, setEntityFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [logRows, profileRows] = await Promise.all([
        fetchAuditLogs(session, { entityType: entityFilter, actionPrefix: actionFilter, limit: 200 }),
        fetchAdminProfiles(session, 'all').catch(() => []),
      ]);
      setLogs(logRows);
      setActorMap(new Map(profileRows.map((p) => [p.id, p.email || p.full_name || p.id.slice(0, 8)])));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load activity logs.';
      setError(msg);
      onNotify(msg, 'err');
    } finally {
      setLoading(false);
    }
  }, [session, entityFilter, actionFilter, onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="admin-toolbar">
        <h2 className="heading-md" style={{ margin: 0 }}>Admin Activity Logs</h2>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <input
            className="field-input"
            style={{ minHeight: 36, width: 180, fontSize: '0.76rem' }}
            placeholder="Filter action (e.g. product.)"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
          />
          <select className="field-select" style={{ minHeight: 36, width: 165 }} value={entityFilter} onChange={(e) => setEntityFilter(e.target.value)}>
            <option value="all">All Entities</option>
            <option value="products">Products</option>
            <option value="product_variants">Variants / Stock</option>
            <option value="product_media">Media</option>
            <option value="collections">Categories</option>
            <option value="orders">Orders</option>
            <option value="enquiries">Enquiries</option>
            <option value="return_requests">Returns</option>
            <option value="homepage_banners">Banners</option>
            <option value="store_settings">Store Settings</option>
            <option value="profiles">Team / Roles</option>
          </select>
        </div>
      </div>

      {error && <div className="admin-toast admin-toast--err" role="alert">{error}</div>}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Time</th><th>Action</th><th>Entity</th><th>Actor</th><th>Details</th></tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center' }}>Loading logs…</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--umber)' }}>No activity logs match this filter yet.</td></tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id}>
                  <td style={{ fontSize: '0.72rem', whiteSpace: 'nowrap' }}>{new Date(l.created_at).toLocaleString('en-IN')}</td>
                  <td><span className="admin-badge admin-badge--gold">{l.action}</span></td>
                  <td style={{ fontSize: '0.72rem' }}>{l.entity_type} {l.entity_id ? `(${l.entity_id.slice(0, 8)})` : ''}</td>
                  <td style={{ fontSize: '0.7rem', color: 'var(--umber)' }}>
                    {l.actor_id ? actorMap.get(l.actor_id) || l.actor_id.slice(0, 8) : 'system'}
                  </td>
                  <td>
                    {Object.keys(l.metadata || {}).length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <button
                          type="button"
                          className="admin-btn-sm"
                          style={{ alignSelf: 'flex-start' }}
                          onClick={() => setExpandedId((prev) => (prev === l.id ? null : l.id))}
                        >
                          {expandedId === l.id ? 'Hide' : 'Metadata'}
                        </button>
                        {expandedId === l.id && (
                          <pre style={{ fontSize: '0.65rem', margin: 0, maxWidth: 280, overflowX: 'auto', background: 'var(--cream)', padding: 6, borderRadius: 4 }}>
                            {JSON.stringify(l.metadata, null, 2)}
                          </pre>
                        )}
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
