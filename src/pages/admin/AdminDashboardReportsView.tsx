import { useCallback, useEffect, useState } from 'react';
import type { SupabaseSession } from '../../lib/supabaseAuth';
import {
  canAccess,
  fetchAdminEnquiries,
  fetchAdminOrders,
  fetchAdminProducts,
  fetchAdminProfiles,
} from '../../lib/adminApi';
import { formatPriceMinor } from '../../lib/commerce';
import type { AdminOrderRow, AdminProductRow, AdminUserProfile } from './AdminTypes';

export function AdminDashboardReportsView({
  session,
  profile,
  onNotify,
  mode,
}: {
  session: SupabaseSession;
  profile: AdminUserProfile;
  onNotify: (msg: string, type?: 'ok' | 'err') => void;
  mode: 'dashboard' | 'reports';
}) {
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [customerCount, setCustomerCount] = useState<number | null>(null);
  const [newEnquiriesCount, setNewEnquiriesCount] = useState<number | null>(null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const canOrders = canAccess(profile, 'orders') || canAccess(profile, 'reports');
  const canProducts = canAccess(profile, 'products') || canAccess(profile, 'inventory');
  const canCustomers = canAccess(profile, 'customers');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ordRes, prodRes, custRows, enqRows] = await Promise.all([
        canOrders ? fetchAdminOrders(session, { page: 1, pageSize: 500 }) : Promise.resolve(null),
        canProducts ? fetchAdminProducts(session, { page: 1, pageSize: 500, status: 'all' }) : Promise.resolve(null),
        canCustomers ? fetchAdminProfiles(session, 'user') : Promise.resolve(null),
        canAccess(profile, 'orders') ? fetchAdminEnquiries(session, { status: 'new' }) : Promise.resolve(null),
      ]);
      if (ordRes) setOrders(ordRes.rows);
      if (prodRes) setProducts(prodRes.rows);
      if (custRows) setCustomerCount(custRows.length);
      if (enqRows) setNewEnquiriesCount(enqRows.length);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load dashboard metrics.';
      setError(msg);
      onNotify(msg, 'err');
    } finally {
      setLoading(false);
    }
  }, [session, profile, canOrders, canProducts, canCustomers, onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredOrders = orders.filter((o) => {
    const day = o.created_at.slice(0, 10);
    if (fromDate && day < fromDate) return false;
    if (toDate && day > toDate) return false;
    return true;
  });

  const verifiedOrders = filteredOrders.filter((o) => o.payment_status === 'verified');
  const totalSalesMinor = verifiedOrders.reduce((s, o) => s + o.total_minor, 0);
  const pendingOrders = orders.filter((o) => o.status === 'pending_payment' || o.status === 'processing').length;
  const lowStockVariants = products
    .filter((p) => !p.is_archived && p.track_inventory !== false)
    .flatMap((p) =>
      (p.product_variants || [])
        .filter(
          (v) =>
            v.is_active !== false &&
            typeof v.stock_quantity === 'number' &&
            v.stock_quantity <= (p.low_stock_threshold ?? 3),
        )
        .map((v) => ({ name: p.name, sku: p.reference_code, size: v.size_label, qty: v.stock_quantity ?? 0 })),
    );

  // Date-wise aggregation (strictly verified paid orders only)
  const byDate = new Map<string, { orders: number; salesMinor: number }>();
  for (const o of verifiedOrders) {
    const day = o.created_at.slice(0, 10);
    const cur = byDate.get(day) || { orders: 0, salesMinor: 0 };
    cur.orders += 1;
    cur.salesMinor += o.total_minor;
    byDate.set(day, cur);
  }
  const dateRows = Array.from(byDate.entries()).sort((a, b) => b[0].localeCompare(a[0]));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {error && (
        <div className="admin-toast admin-toast--err" role="alert">
          {error}
        </div>
      )}

      <div className="admin-stat-grid">
        {canOrders && (
          <>
            <div className="admin-stat">
              <span className="admin-stat__label">Verified Sales</span>
              <span className="admin-stat__value">{loading ? '…' : formatPriceMinor(totalSalesMinor, 'INR') || '₹0'}</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat__label">Orders</span>
              <span className="admin-stat__value">{loading ? '…' : filteredOrders.length}</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat__label">Pending Orders</span>
              <span className="admin-stat__value" style={{ color: 'var(--wine)' }}>{loading ? '…' : pendingOrders}</span>
            </div>
          </>
        )}
        {canAccess(profile, 'orders') && newEnquiriesCount !== null && (
          <div className="admin-stat">
            <span className="admin-stat__label">New Enquiries</span>
            <span className="admin-stat__value" style={{ color: newEnquiriesCount > 0 ? 'var(--champagne)' : 'var(--espresso)' }}>
              {loading ? '…' : newEnquiriesCount}
            </span>
          </div>
        )}
        {canCustomers && customerCount !== null && (
          <div className="admin-stat">
            <span className="admin-stat__label">Customers</span>
            <span className="admin-stat__value">{loading ? '…' : customerCount}</span>
          </div>
        )}
        {canProducts && (
          <>
            <div className="admin-stat">
              <span className="admin-stat__label">Active Products</span>
              <span className="admin-stat__value">{loading ? '…' : products.filter((p) => !p.is_archived).length}</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat__label">Low / Out Stock Alerts</span>
              <span className="admin-stat__value" style={{ color: lowStockVariants.length > 0 ? 'var(--error)' : 'var(--success)' }}>
                {loading ? '…' : lowStockVariants.length}
              </span>
            </div>
          </>
        )}
      </div>

      {!canOrders && !canProducts && !canCustomers && (
        <div className="admin-card">
          <p className="prose-body" style={{ margin: 0 }}>
            Welcome to the RUHA Admin Portal. Select an assigned module from the sidebar.
          </p>
        </div>
      )}

      {mode === 'reports' && (
        <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="admin-toolbar">
            <h2 className="heading-md">Date-Wise Sales Report (Verified Payments Only)</h2>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <input type="date" className="field-input" style={{ minHeight: 36, width: 155 }} value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
              <span style={{ fontSize: '0.72rem', color: 'var(--umber)' }}>to</span>
              <input type="date" className="field-input" style={{ minHeight: 36, width: 155 }} value={toDate} onChange={(e) => setToDate(e.target.value)} />
            </div>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Date</th><th>Verified Orders</th><th>Total Sales (INR)</th></tr></thead>
              <tbody>
                {dateRows.length === 0 ? (
                  <tr><td colSpan={3} style={{ padding: '1.5rem', color: 'var(--umber)', textAlign: 'center' }}>No verified paid orders in selected date range.</td></tr>
                ) : (
                  dateRows.map(([day, stats]) => (
                    <tr key={day}>
                      <td>{day}</td>
                      <td>{stats.orders}</td>
                      <td style={{ fontWeight: 600 }}>{formatPriceMinor(stats.salesMinor, 'INR')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {mode === 'dashboard' && canProducts && lowStockVariants.length > 0 && (
        <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h2 className="heading-md">Low-Stock Alerts</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Product</th><th>Size</th><th>Stock</th></tr></thead>
              <tbody>
                {lowStockVariants.slice(0, 12).map((item, idx) => (
                  <tr key={idx}>
                    <td><strong>{item.name}</strong> <span style={{ color: 'var(--umber)', fontSize: '0.7rem' }}>({item.sku})</span></td>
                    <td>{item.size}</td>
                    <td><span className={`admin-badge ${item.qty <= 0 ? 'admin-badge--red' : 'admin-badge--gold'}`}>{item.qty <= 0 ? 'Out of stock' : `${item.qty} left`}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
