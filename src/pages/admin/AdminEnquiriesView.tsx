import { useCallback, useEffect, useState } from 'react';
import { MessageCircle, Save, Search } from 'lucide-react';
import type { SupabaseSession } from '../../lib/supabaseAuth';
import { fetchAdminEnquiries, updateEnquiry } from '../../lib/adminApi';
import type { AdminEnquiryRow } from './AdminTypes';

const ENQUIRY_STATUSES: AdminEnquiryRow['status'][] = [
  'new',
  'contacted',
  'confirmed',
  'closed',
  'archived',
];

function buildWhatsAppReplyUrl(enq: AdminEnquiryRow): string | null {
  const digits = enq.phone.replace(/\D/g, '');
  if (digits.length < 7) return null;
  const text = encodeURIComponent(
    `Hello ${enq.customer_name},\n\nThank you for reaching out to RUHA BOUTIQUE regarding ${enq.product_name || enq.interest} (Ref: ${enq.reference_id}).\n\n`,
  );
  return `https://wa.me/${digits}?text=${text}`;
}

export function AdminEnquiriesView({
  session,
  onNotify,
}: {
  session: SupabaseSession;
  onNotify: (msg: string, type?: 'ok' | 'err') => void;
}) {
  const [rows, setRows] = useState<AdminEnquiryRow[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [draftStatuses, setDraftStatuses] = useState<Record<string, AdminEnquiryRow['status']>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminEnquiries(session, { status: statusFilter, search });
      setRows(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load enquiries.';
      setError(msg);
      onNotify(msg, 'err');
    } finally {
      setLoading(false);
    }
  }, [session, statusFilter, search, onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async (enq: AdminEnquiryRow) => {
    const nextStatus = draftStatuses[enq.id] ?? enq.status;
    const nextNotes = notes[enq.id] ?? enq.admin_notes ?? '';
    setBusyId(enq.id);
    try {
      await updateEnquiry(session, enq.id, { status: nextStatus, admin_notes: nextNotes });
      onNotify(`Enquiry ${enq.reference_id} updated to ${nextStatus}.`, 'ok');
      await load();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update enquiry.', 'err');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-toolbar">
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--umber)' }} />
            <input
              className="field-input"
              style={{ paddingLeft: 32, minHeight: 38, width: 250 }}
              placeholder="Search ref, name, phone, product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="field-select"
            style={{ minHeight: 38, width: 160 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            {ENQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <span style={{ fontSize: '0.76rem', color: 'var(--umber)' }}>
          {rows.length} enquiry record(s)
        </span>
      </div>

      {error && (
        <div className="admin-toast admin-toast--err" role="alert">
          {error}
        </div>
      )}

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Reference &amp; Date</th>
                <th>Customer</th>
                <th>Product / Interest</th>
                <th>Message</th>
                <th>Status &amp; Internal Note</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--umber)' }}>
                    Loading customer enquiries from Supabase…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--umber)' }}>
                    No enquiries match this filter yet.
                  </td>
                </tr>
              ) : (
                rows.map((enq) => {
                  const statusVal = draftStatuses[enq.id] ?? enq.status;
                  const noteVal = notes[enq.id] ?? enq.admin_notes ?? '';
                  const waUrl = buildWhatsAppReplyUrl(enq);
                  return (
                    <tr key={enq.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 600 }}>{enq.reference_id}</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>
                          {new Date(enq.created_at).toLocaleString('en-IN')}
                        </div>
                        <span className="admin-badge admin-badge--muted" style={{ marginTop: 4 }}>
                          {enq.source}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{enq.customer_name}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--umber)' }}>{enq.phone}</div>
                        {enq.email && (
                          <div style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>{enq.email}</div>
                        )}
                        <div style={{ fontSize: '0.66rem', color: 'var(--umber)' }}>{enq.country}</div>
                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="admin-btn-sm"
                            style={{ marginTop: 6, textDecoration: 'none' }}
                          >
                            <MessageCircle size={11} /> Reply on WhatsApp
                          </a>
                        )}
                      </td>
                      <td style={{ minWidth: 160 }}>
                        <div style={{ fontWeight: 500 }}>{enq.product_name || enq.interest}</div>
                        {enq.preferred_size && (
                          <div style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>
                            Size: {enq.preferred_size}
                          </div>
                        )}
                        <div style={{ fontSize: '0.64rem', color: 'var(--umber)' }}>
                          Email delivery: {enq.email_delivery_status}
                        </div>
                      </td>
                      <td style={{ maxWidth: 260, fontSize: '0.74rem', lineHeight: 1.45 }}>
                        {enq.message}
                      </td>
                      <td style={{ minWidth: 210 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                          <select
                            className="field-select"
                            style={{ minHeight: 32, fontSize: '0.72rem' }}
                            value={statusVal}
                            onChange={(e) =>
                              setDraftStatuses((prev) => ({
                                ...prev,
                                [enq.id]: e.target.value as AdminEnquiryRow['status'],
                              }))
                            }
                          >
                            {ENQUIRY_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <textarea
                            className="field-input"
                            rows={2}
                            style={{ fontSize: '0.72rem', minHeight: 52 }}
                            placeholder="Internal note..."
                            value={noteVal}
                            onChange={(e) => setNotes((prev) => ({ ...prev, [enq.id]: e.target.value }))}
                          />
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span
                              className={`admin-badge ${
                                enq.status === 'confirmed'
                                  ? 'admin-badge--green'
                                  : enq.status === 'new'
                                    ? 'admin-badge--gold'
                                    : 'admin-badge--muted'
                              }`}
                            >
                              {enq.status}
                            </span>
                            <button
                              type="button"
                              className="admin-btn-sm"
                              disabled={busyId === enq.id}
                              onClick={() => void handleSave(enq)}
                            >
                              <Save size={12} /> {busyId === enq.id ? 'Saving…' : 'Save'}
                            </button>
                          </div>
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
