import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Save, Search } from 'lucide-react';
import type { SupabaseSession } from '../../lib/supabaseAuth';
import { fetchAdminProducts, updateProductFlags, updateVariantDetails } from '../../lib/adminApi';
import { formatPriceMinor } from '../../lib/commerce';
import type { AdminProductRow } from './AdminTypes';

export function AdminInventoryView({
  session,
  onNotify,
}: {
  session: SupabaseSession;
  onNotify: (msg: string, type?: 'ok' | 'err') => void;
}) {
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [draftStock, setDraftStock] = useState<Record<string, string>>({});
  const [draftSku, setDraftSku] = useState<Record<string, string>>({});
  const [draftPrice, setDraftPrice] = useState<Record<string, string>>({});
  const [draftUnlimited, setDraftUnlimited] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'low' | 'out' | 'unlimited'>('all');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { rows } = await fetchAdminProducts(session, { page: 1, pageSize: 250, status: 'all' });
      setProducts(rows.filter((p) => !p.is_archived));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load inventory.';
      setError(msg);
      onNotify(msg, 'err');
    } finally {
      setLoading(false);
    }
  }, [session, onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  const variantRows = products.flatMap((p) =>
    (p.product_variants || []).map((v) => ({
      product: p,
      variant: v,
      threshold: p.low_stock_threshold ?? 3,
      isUnlimited: p.track_inventory === false || v.stock_quantity === null,
      qty: typeof v.stock_quantity === 'number' ? v.stock_quantity : null,
    })),
  );

  const q = search.trim().toLowerCase();
  const filtered = variantRows.filter((row) => {
    if (q) {
      const hay = `${row.product.name} ${row.product.reference_code} ${row.variant.sku || ''} ${row.variant.size_label}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filter === 'unlimited') return row.isUnlimited;
    if (filter === 'out') return !row.isUnlimited && (row.qty ?? 0) <= 0;
    if (filter === 'low') return !row.isUnlimited && (row.qty ?? 0) > 0 && (row.qty ?? 0) <= row.threshold;
    return true;
  });

  const lowCount = variantRows.filter((r) => !r.isUnlimited && (r.qty ?? 0) > 0 && (r.qty ?? 0) <= r.threshold).length;
  const outCount = variantRows.filter((r) => !r.isUnlimited && (r.qty ?? 0) <= 0).length;
  const unlimitedCount = variantRows.filter((r) => r.isUnlimited).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="admin-stat-grid">
        <div className="admin-stat">
          <span className="admin-stat__label">Total Variants</span>
          <span className="admin-stat__value">{variantRows.length}</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat__label">Low-Stock Alerts</span>
          <span className="admin-stat__value" style={{ color: 'var(--wine)' }}>{lowCount}</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat__label">Out-of-Stock</span>
          <span className="admin-stat__value" style={{ color: 'var(--error)' }}>{outCount}</span>
        </div>
        <div className="admin-stat">
          <span className="admin-stat__label">Unlimited / Untracked</span>
          <span className="admin-stat__value">{unlimitedCount}</span>
        </div>
      </div>

      <div className="admin-toolbar">
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--umber)' }} />
            <input
              className="field-input"
              style={{ paddingLeft: 32, minHeight: 36, width: 200 }}
              placeholder="Filter product, SKU, size..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {(['all', 'low', 'out', 'unlimited'] as const).map((f) => (
            <button
              key={f}
              type="button"
              className={`filter-chip ${filter === f ? 'filter-chip--active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all'
                ? 'All Sizes'
                : f === 'low'
                  ? `Low (${lowCount})`
                  : f === 'out'
                    ? `Out (${outCount})`
                    : `Unlimited (${unlimitedCount})`}
            </button>
          ))}
        </div>
        <span style={{ fontSize: '0.72rem', color: 'var(--umber)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <AlertTriangle size={13} style={{ color: 'var(--champagne)' }} /> Checkout stock deducts atomically via server-side webhook RPC
        </span>
      </div>

      {error && <div className="admin-toast admin-toast--err" role="alert">{error}</div>}

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product &amp; Tracking</th>
                <th>Size / SKU</th>
                <th>Price Override</th>
                <th>Status</th>
                <th>Stock Qty</th>
                <th>Save</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--umber)' }}>Loading inventory…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--umber)' }}>No variants match this filter.</td></tr>
              ) : (
                filtered.map(({ product, variant, qty, threshold, isUnlimited }) => {
                  const key = variant.id || `${product.id}-${variant.size_label}`;
                  const unlimVal = draftUnlimited[key] ?? (variant.stock_quantity === null);
                  const stockVal = draftStock[key] ?? (qty !== null ? String(qty) : '0');
                  const skuVal = draftSku[key] ?? variant.sku ?? '';
                  const priceVal = draftPrice[key] ?? (variant.price_minor !== null ? String(variant.price_minor / 100) : '');
                  return (
                    <tr key={key}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{product.name}</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--umber)', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span>{product.reference_code}</span>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                            <input
                              type="checkbox"
                              checked={product.track_inventory !== false}
                              onChange={async (e) => {
                                try {
                                  await updateProductFlags(
                                    session,
                                    product.id,
                                    { track_inventory: e.target.checked },
                                    'product.tracking_updated',
                                  );
                                  onNotify(`Inventory tracking ${e.target.checked ? 'enabled' : 'disabled'} for ${product.reference_code}.`, 'ok');
                                  void load();
                                } catch (err) {
                                  onNotify(err instanceof Error ? err.message : 'Failed to update tracking.', 'err');
                                }
                              }}
                            /> Tracked
                          </label>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{variant.size_label}</div>
                        <input
                          className="field-input"
                          style={{ minHeight: 28, width: 130, fontSize: '0.68rem', marginTop: 2 }}
                          placeholder="Variant SKU"
                          value={skuVal}
                          onChange={(e) => setDraftSku((prev) => ({ ...prev, [key]: e.target.value }))}
                        />
                      </td>
                      <td>
                        <input
                          className="field-input"
                          type="number"
                          step="0.01"
                          min="0"
                          style={{ minHeight: 32, width: 95, fontSize: '0.74rem' }}
                          placeholder={formatPriceMinor(product.price_minor, product.currency_code) || 'Base'}
                          value={priceVal}
                          onChange={(e) => setDraftPrice((prev) => ({ ...prev, [key]: e.target.value }))}
                        />
                      </td>
                      <td>
                        {isUnlimited ? (
                          <span className="admin-badge admin-badge--muted">Unlimited</span>
                        ) : (
                          <span className={`admin-badge ${(qty ?? 0) <= 0 ? 'admin-badge--red' : (qty ?? 0) <= threshold ? 'admin-badge--gold' : 'admin-badge--green'}`}>
                            {(qty ?? 0) <= 0 ? 'Out of stock' : (qty ?? 0) <= threshold ? 'Low stock' : 'In stock'}
                          </span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <input
                            type="number"
                            min="0"
                            className="field-input"
                            style={{ width: 78, minHeight: 32, fontSize: '0.76rem' }}
                            disabled={unlimVal}
                            value={unlimVal ? '' : stockVal}
                            onChange={(e) => setDraftStock((prev) => ({ ...prev, [key]: e.target.value }))}
                          />
                          <label style={{ fontSize: '0.66rem', display: 'inline-flex', alignItems: 'center', gap: 3, whiteSpace: 'nowrap' }}>
                            <input
                              type="checkbox"
                              checked={unlimVal}
                              onChange={(e) => setDraftUnlimited((prev) => ({ ...prev, [key]: e.target.checked }))}
                            /> ∞
                          </label>
                        </div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-btn-sm"
                          disabled={!variant.id || busyKey === key}
                          onClick={async () => {
                            if (!variant.id) return;
                            setBusyKey(key);
                            try {
                              await updateVariantDetails(session, variant.id, product.id, {
                                sku: skuVal || null,
                                price_minor: priceVal.trim() ? Math.round(Number(priceVal) * 100) : null,
                                stock_quantity: unlimVal ? null : Number(stockVal),
                              });
                              onNotify(`Saved ${product.reference_code} (${variant.size_label}).`, 'ok');
                              await load();
                            } catch (err) {
                              onNotify(err instanceof Error ? err.message : 'Stock update failed.', 'err');
                            } finally {
                              setBusyKey(null);
                            }
                          }}
                        >
                          <Save size={12} /> {busyKey === key ? '…' : 'Save'}
                        </button>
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
