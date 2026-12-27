import { useCallback, useEffect, useState } from 'react';
import { Eye, Lock, Search, X } from 'lucide-react';
import type { SupabaseSession } from '../../lib/supabaseAuth';
import { fetchAdminOrders, updateOrderStatus } from '../../lib/adminApi';
import { formatPriceMinor } from '../../lib/commerce';
import type { AdminOrderRow } from './AdminTypes';

const PAGE_SIZE = 15;
const ORDER_STATUSES: AdminOrderRow['status'][] = [
  'pending_payment',
  'paid',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
];

export function AdminOrdersView({
  session,
  onNotify,
}: {
  session: SupabaseSession;
  onNotify: (msg: string, type?: 'ok' | 'err') => void;
}) {
  const [rows, setRows] = useState<AdminOrderRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminOrders(session, { page, pageSize: PAGE_SIZE, status: statusFilter, search });
      setRows(res.rows);
      setTotal(res.total);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load orders.';
      setError(msg);
      onNotify(msg, 'err');
    } finally {
      setLoading(false);
    }
  }, [session, page, statusFilter, search, onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleStatusChange = async (ord: AdminOrderRow, nextStatus: AdminOrderRow['status']) => {
    const fulfillmentStatuses: AdminOrderRow['status'][] = ['paid', 'processing', 'shipped', 'delivered'];
    if (ord.payment_status !== 'verified' && fulfillmentStatuses.includes(nextStatus)) {
      const ok = window.confirm(
        `Payment for ${ord.order_number} is "${ord.payment_status}" (not verified by gateway webhook). Are you sure you want to change order status to "${nextStatus.replace('_', ' ')}"? Payment verification itself remains locked to the server webhook.`,
      );
      if (!ok) return;
    }
    setBusyId(ord.id);
    try {
      await updateOrderStatus(session, ord.id, nextStatus);
      onNotify(`Order ${ord.order_number} marked ${nextStatus.replace('_', ' ')}.`, 'ok');
      await load();
      if (selectedOrder?.id === ord.id) {
        setSelectedOrder({ ...ord, status: nextStatus });
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Status update failed.', 'err');
    } finally {
      setBusyId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-toolbar">
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--umber)' }} />
            <input
              className="field-input"
              style={{ paddingLeft: 32, minHeight: 38, width: 240 }}
              placeholder="Search order #, name, phone, email..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="field-select" style={{ minHeight: 38, width: 170 }} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="all">All Statuses</option>
            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
        </div>
        <span style={{ fontSize: '0.72rem', color: 'var(--umber)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <Lock size={12} style={{ color: 'var(--champagne)' }} /> Online Payments Only (COD Disabled) · Verified by Gateway Webhook
        </span>
      </div>

      {error && <div className="admin-toast admin-toast--err" role="alert">{error}</div>}

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment Verification</th>
                <th>Order Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--umber)' }}>Loading orders…</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--umber)' }}>No orders yet. Orders appear here after customers complete online checkout.</td></tr>
              ) : (
                rows.map((ord) => (
                  <tr key={ord.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{ord.order_number}</div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>{new Date(ord.created_at).toLocaleDateString('en-IN')}</div>
                    </td>
                    <td>
                      <div>{ord.customer_name}</div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>{ord.customer_phone}</div>
                      {ord.customer_email && <div style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>{ord.customer_email}</div>}
                    </td>
                    <td>
                      {(ord.order_items || []).map((it) => (
                        <div key={it.id} style={{ fontSize: '0.72rem' }}>
                          {it.product_name} {it.size_label ? `(${it.size_label})` : ''} × {it.quantity}
                        </div>
                      ))}
                    </td>
                    <td style={{ fontWeight: 600 }}>{formatPriceMinor(ord.total_minor, ord.currency_code)}</td>
                    <td>
                      <span className={`admin-badge ${ord.payment_status === 'verified' ? 'admin-badge--green' : ord.payment_status === 'failed' ? 'admin-badge--red' : 'admin-badge--gold'}`}>
                        {ord.payment_status}
                      </span>
                      <div style={{ fontSize: '0.64rem', color: 'var(--umber)', marginTop: 2 }}>
                        Method: {ord.payment_method}
                      </div>
                    </td>
                    <td>
                      <select
                        className="field-select"
                        style={{ minHeight: 34, fontSize: '0.72rem', minWidth: 140 }}
                        value={ord.status}
                        disabled={busyId === ord.id}
                        onChange={(e) => void handleStatusChange(ord, e.target.value as AdminOrderRow['status'])}
                      >
                        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                      </select>
                    </td>
                    <td>
                      <button type="button" className="admin-btn-sm" onClick={() => setSelectedOrder(ord)}>
                        <Eye size={12} /> View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', fontSize: '0.76rem', color: 'var(--umber)' }}>
          <span>Showing {rows.length} of {total} orders (Page {page} / {totalPages})</span>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <button type="button" className="admin-btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
            <button type="button" className="admin-btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
          </div>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="drawer-backdrop"
          style={{ alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={() => setSelectedOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="admin-card"
            style={{ width: 'min(720px, 100%)', maxHeight: '90vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 className="heading-md" style={{ margin: 0 }}>Order {selectedOrder.order_number}</h2>
                <p style={{ fontSize: '0.72rem', color: 'var(--umber)', margin: '0.15rem 0 0' }}>
                  Placed {new Date(selectedOrder.created_at).toLocaleString('en-IN')} · Online Payment Only
                </p>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)} aria-label="Close"><X size={20} /></button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem', fontSize: '0.78rem' }}>
              <div style={{ border: '1px solid var(--cream-deep)', borderRadius: 6, padding: '0.85rem' }}>
                <div className="field-label" style={{ marginBottom: 6 }}>Customer</div>
                <div><strong>{selectedOrder.customer_name}</strong></div>
                <div>{selectedOrder.customer_phone}</div>
                {selectedOrder.customer_email && <div>{selectedOrder.customer_email}</div>}
              </div>
              <div style={{ border: '1px solid var(--cream-deep)', borderRadius: 6, padding: '0.85rem' }}>
                <div className="field-label" style={{ marginBottom: 6 }}>Payment &amp; Inventory Lock</div>
                <div>Status: <strong>{selectedOrder.payment_status}</strong> ({selectedOrder.payment_method})</div>
                {selectedOrder.payment_provider && <div>Gateway: {selectedOrder.payment_provider}</div>}
                {selectedOrder.provider_order_id && <div style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>Order Ref: {selectedOrder.provider_order_id}</div>}
                {selectedOrder.provider_payment_id && <div style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>Payment Ref: {selectedOrder.provider_payment_id}</div>}
                <div style={{ marginTop: 4, fontSize: '0.7rem' }}>
                  Stock Deducted: {selectedOrder.stock_decremented_at ? new Date(selectedOrder.stock_decremented_at).toLocaleString('en-IN') : 'Pending verified payment'}
                </div>
              </div>
            </div>

            <div style={{ border: '1px solid var(--cream-deep)', borderRadius: 6, padding: '0.85rem', fontSize: '0.78rem' }}>
              <div className="field-label" style={{ marginBottom: 6 }}>Shipping Address</div>
              {Object.keys(selectedOrder.shipping_address || {}).length === 0 ? (
                <span style={{ color: 'var(--umber)' }}>No shipping address recorded.</span>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem 1rem' }}>
                  {Object.entries(selectedOrder.shipping_address).map(([k, v]) => (
                    <span key={k}><strong>{k}:</strong> {String(v)}</span>
                  ))}
                </div>
              )}
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Item</th><th>SKU</th><th>Size</th><th>Qty</th><th>Unit</th><th>Line Total</th></tr></thead>
                <tbody>
                  {(selectedOrder.order_items || []).map((it) => (
                    <tr key={it.id}>
                      <td>{it.product_name}</td>
                      <td style={{ fontSize: '0.7rem', color: 'var(--umber)' }}>{it.reference_code}</td>
                      <td>{it.size_label || '—'}</td>
                      <td>{it.quantity}</td>
                      <td>{formatPriceMinor(it.unit_price_minor, it.currency_code || selectedOrder.currency_code)}</td>
                      <td style={{ fontWeight: 600 }}>{formatPriceMinor(it.line_total_minor, it.currency_code || selectedOrder.currency_code)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', alignItems: 'flex-end', fontSize: '0.8rem' }}>
              <div>Subtotal: {formatPriceMinor(selectedOrder.subtotal_minor, selectedOrder.currency_code)}</div>
              <div>Shipping: {formatPriceMinor(selectedOrder.shipping_minor, selectedOrder.currency_code)}</div>
              <div>Tax: {formatPriceMinor(selectedOrder.tax_minor, selectedOrder.currency_code)}</div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Total: {formatPriceMinor(selectedOrder.total_minor, selectedOrder.currency_code)}</div>
            </div>

            {selectedOrder.notes && (
              <div style={{ fontSize: '0.76rem', color: 'var(--umber)', borderTop: '1px solid var(--cream-deep)', paddingTop: '0.65rem' }}>
                <strong>Customer Notes:</strong> {selectedOrder.notes}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
