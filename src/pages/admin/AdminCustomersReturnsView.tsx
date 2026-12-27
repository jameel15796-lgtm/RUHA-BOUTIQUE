import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Search } from 'lucide-react';
import type { SupabaseSession } from '../../lib/supabaseAuth';
import {
  fetchAdminProfiles,
  fetchAdminReturns,
  updateReturnStatus,
} from '../../lib/adminApi';
import type { AdminCustomerRow, AdminReturnRow } from './AdminTypes';

export function AdminCustomersView({
  session,
  onNotify,
}: {
  session: SupabaseSession;
  onNotify: (msg: string, type?: 'ok' | 'err') => void;
}) {
  const [rows, setRows] = useState<AdminCustomerRow[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setRows(await fetchAdminProfiles(session, 'user', search));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load customers.';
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-toolbar">
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--umber)' }} />
          <input
            className="field-input"
            style={{ paddingLeft: 32, minHeight: 38, width: 260 }}
            placeholder="Search customer name, email, mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span style={{ fontSize: '0.76rem', color: 'var(--umber)' }}>{rows.length} registered customer(s)</span>
      </div>

      {error && <div className="admin-toast admin-toast--err" role="alert">{error}</div>}

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email Verification</th>
                <th>Mobile</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--umber)' }}>Loading customers…</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--umber)' }}>No registered customers yet.</td></tr>
              ) : (
                rows.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>{c.full_name || '—'}</td>
                    <td>
                      <div>{c.email || '—'}</div>
                      {c.email_verified_at && (
                        <span style={{ fontSize: '0.66rem', color: 'var(--success)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <CheckCircle2 size={11} /> OTP Verified
                        </span>
                      )}
                    </td>
                    <td>{c.phone || '—'}</td>
                    <td>{new Date(c.created_at).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AdminReturnsView({
  session,
  onNotify,
}: {
  session: SupabaseSession;
  onNotify: (msg: string, type?: 'ok' | 'err') => void;
}) {
  const [rows, setRows] = useState<AdminReturnRow[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setRows(await fetchAdminReturns(session, statusFilter));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load return requests.';
      setError(msg);
      onNotify(msg, 'err');
    } finally {
      setLoading(false);
    }
  }, [session, statusFilter, onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-toolbar">
        <select className="field-select" style={{ minHeight: 38, width: 180 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Requests</option>
          <option value="requested">Requested</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="received">Received</option>
          <option value="completed">Completed</option>
        </select>
        <span style={{ fontSize: '0.76rem', color: 'var(--umber)' }}>{rows.length} request(s)</span>
      </div>

      {error && <div className="admin-toast admin-toast--err" role="alert">{error}</div>}

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Request / Order</th>
                <th>Customer</th>
                <th>Type / Size</th>
                <th>Reason</th>
                <th>Admin Note &amp; Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--umber)' }}>Loading return requests…</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--umber)' }}>No return or exchange requests yet.</td></tr>
              ) : (
                rows.map((rr) => {
                  const noteVal = notes[rr.id] ?? rr.admin_notes ?? '';
                  return (
                    <tr key={rr.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{rr.request_number}</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>Order: {rr.orders?.order_number || rr.order_id.slice(0, 8)}</div>
                      </td>
                      <td>
                        <div>{rr.orders?.customer_name || '—'}</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>{rr.orders?.customer_phone || ''}</div>
                      </td>
                      <td>
                        <span className="admin-badge admin-badge--gold">{rr.request_type}</span>
                        {rr.requested_size && <div style={{ fontSize: '0.68rem', marginTop: 2 }}>Size: {rr.requested_size}</div>}
                      </td>
                      <td style={{ maxWidth: 240, fontSize: '0.74rem' }}>{rr.reason}</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', minWidth: 190 }}>
                          <input
                            className="field-input"
                            style={{ minHeight: 32, fontSize: '0.72rem' }}
                            placeholder="Internal note..."
                            value={noteVal}
                            onChange={(e) => setNotes((p) => ({ ...p, [rr.id]: e.target.value }))}
                          />
                          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                            {(['approved', 'rejected', 'received', 'completed'] as const).map((next) => (
                              <button
                                key={next}
                                type="button"
                                className={`admin-btn-sm ${next === 'rejected' ? 'admin-btn-sm--danger' : ''}`}
                                disabled={busyId === rr.id}
                                onClick={async () => {
                                  setBusyId(rr.id);
                                  try {
                                    await updateReturnStatus(session, rr.id, next, noteVal);
                                    onNotify(`${rr.request_number} marked ${next}.`, 'ok');
                                    await load();
                                  } catch (err) {
                                    onNotify(err instanceof Error ? err.message : 'Update failed.', 'err');
                                  } finally {
                                    setBusyId(null);
                                  }
                                }}
                              >
                                {next}
                              </button>
                            ))}
                          </div>
                          <span className={`admin-badge ${rr.status === 'approved' || rr.status === 'completed' ? 'admin-badge--green' : rr.status === 'rejected' ? 'admin-badge--red' : 'admin-badge--muted'}`} style={{ alignSelf: 'flex-start' }}>
                            Current: {rr.status}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
