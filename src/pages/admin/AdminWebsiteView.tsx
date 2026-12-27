import React, { useCallback, useEffect, useState } from 'react';
import { Edit2, Eye, EyeOff, Lock, Plus, Star, Trash2 } from 'lucide-react';
import {
  canSafelyDeleteCategory,
  formatDepartmentLabel,
  formatDivisionLabel,
} from '../../lib/categoryFiltering';
import type { SupabaseSession } from '../../lib/supabaseAuth';
import {
  deleteBanner,
  deleteCollection,
  fetchAdminBanners,
  fetchAdminProducts,
  fetchAllCollections,
  fetchStoreSettings,
  reassignProductCategory,
  saveAnnouncementBarSetting,
  savePaymentCurrencySetting,
  saveReturnPolicySetting,
  updateProductFlags,
  upsertBanner,
  upsertCollection,
} from '../../lib/adminApi';
import type {
  AdminBannerRow,
  AdminCollectionRow,
  AdminProductRow,
  AnnouncementBarSetting,
  PaymentSettingsValue,
  ReturnPolicySetting,
} from './AdminTypes';

export function AdminWebsiteView({
  session,
  onNotify,
}: {
  session: SupabaseSession;
  onNotify: (msg: string, type?: 'ok' | 'err') => void;
}) {
  const [banners, setBanners] = useState<AdminBannerRow[]>([]);
  const [categories, setCategories] = useState<AdminCollectionRow[]>([]);
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [policy, setPolicy] = useState<ReturnPolicySetting>({
    window_days: 7,
    allow_returns: true,
    allow_exchanges: true,
    custom_orders_returnable: false,
    summary: '',
  });
  const [announcement, setAnnouncement] = useState<AnnouncementBarSetting>({
    enabled: false,
    text: '',
    link: '/collections',
  });
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettingsValue>({
    online_only: true,
    cod_enabled: false,
    currency: 'INR',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Banner create / edit form
  const [bEditingId, setBEditingId] = useState<string | null>(null);
  const [bEyebrow, setBEyebrow] = useState('');
  const [bTitle, setBTitle] = useState('');
  const [bSub, setBSub] = useState('');
  const [bImg, setBImg] = useState('');
  const [bCtaLabel, setBCtaLabel] = useState('Explore Collection');
  const [bLink, setBLink] = useState('/collections');
  const [bSecLabel, setBSecLabel] = useState('');
  const [bSecLink, setBSecLink] = useState('');
  const [bOrder, setBOrder] = useState('0');
  const [bActive, setBActive] = useState(true);

  // Category create / edit form
  const [cEditingId, setCEditingId] = useState<string | null>(null);
  const [cTitle, setCTitle] = useState('');
  const [cSlug, setCSlug] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cImageUrl, setCImageUrl] = useState('');
  const [cDept, setCDept] = useState<'clothing' | 'jewellery' | 'accessories'>('clothing');
  const [cDiv, setCDiv] = useState<'everyday' | 'signature' | ''>('signature');
  const [cParentId, setCParentId] = useState('');
  const [cOrder, setCOrder] = useState('0');
  const [cIsActive, setCIsActive] = useState(true);
  const [cIsHidden, setCIsHidden] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [bRows, cRows, settings, prodRes] = await Promise.all([
        fetchAdminBanners(session),
        fetchAllCollections(session),
        fetchStoreSettings(session),
        fetchAdminProducts(session, { page: 1, pageSize: 100, status: 'all' }).catch(() => ({ rows: [], total: 0 })),
      ]);
      setBanners(bRows);
      setCategories(cRows);
      setProducts(prodRes.rows);
      if (settings.returnPolicy) setPolicy(settings.returnPolicy);
      if (settings.announcementBar) setAnnouncement(settings.announcementBar);
      if (settings.paymentSettings) {
        setPaymentSettings({
          online_only: true,
          cod_enabled: false,
          currency: settings.paymentSettings.currency || 'INR',
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load website settings.';
      setError(msg);
      onNotify(msg, 'err');
    } finally {
      setLoading(false);
    }
  }, [session, onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  const resetBannerForm = () => {
    setBEditingId(null);
    setBEyebrow('');
    setBTitle('');
    setBSub('');
    setBImg('');
    setBCtaLabel('Explore Collection');
    setBLink('/collections');
    setBSecLabel('');
    setBSecLink('');
    setBOrder(String(banners.length));
    setBActive(true);
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bTitle.trim() || !bImg.trim()) return;
    try {
      await upsertBanner(session, {
        id: bEditingId || undefined,
        eyebrow: bEyebrow.trim(),
        title: bTitle.trim(),
        subtitle: bSub.trim(),
        image_url: bImg.trim(),
        cta_label: bCtaLabel.trim() || 'Explore',
        cta_link: bLink.trim() || '/collections',
        secondary_label: bSecLabel.trim(),
        secondary_link: bSecLink.trim(),
        sort_order: Number(bOrder) || 0,
        is_active: bActive,
      });
      onNotify(bEditingId ? 'Banner updated.' : 'Banner added.', 'ok');
      resetBannerForm();
      await load();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Banner save failed.', 'err');
    }
  };

  const resetCategoryForm = () => {
    setCEditingId(null);
    setCTitle('');
    setCSlug('');
    setCDesc('');
    setCImageUrl('');
    setCDept('clothing');
    setCDiv('signature');
    setCParentId('');
    setCOrder('0');
    setCIsActive(true);
    setCIsHidden(false);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim() || !cSlug.trim()) return;
    try {
      await upsertCollection(session, {
        id: cEditingId || undefined,
        title: cTitle.trim(),
        slug: cSlug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
        short_description: cDesc.trim() || `${cTitle.trim()} collection`,
        image_url: cImageUrl.trim(),
        department: cDept,
        division: cDiv || null,
        parent_id: cParentId || null,
        sort_order: Number(cOrder) || 0,
        is_active: cIsActive,
        is_hidden: cIsHidden,
      });
      onNotify(cEditingId ? 'Category updated.' : 'Category added.', 'ok');
      resetCategoryForm();
      await load();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Category save failed.', 'err');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {error && <div className="admin-toast admin-toast--err" role="alert">{error}</div>}
      {loading && <p className="prose-body" style={{ margin: 0 }}>Loading website CMS &amp; store settings from Supabase…</p>}

      {/* 1. Homepage Banners */}
      <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h2 className="heading-md" style={{ margin: 0 }}>Homepage Banners</h2>
          {bEditingId && <button type="button" className="admin-btn-sm" onClick={resetBannerForm}>Cancel Edit</button>}
        </div>
        <form onSubmit={handleSaveBanner} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.65rem', alignItems: 'end' }}>
          <label className="field-group"><span className="field-label">Eyebrow</span><input className="field-input" value={bEyebrow} onChange={(e) => setBEyebrow(e.target.value)} placeholder="e.g. Festive Edit" /></label>
          <label className="field-group"><span className="field-label">Banner Title *</span><input className="field-input" required value={bTitle} onChange={(e) => setBTitle(e.target.value)} /></label>
          <label className="field-group"><span className="field-label">Subtitle</span><input className="field-input" value={bSub} onChange={(e) => setBSub(e.target.value)} /></label>
          <label className="field-group"><span className="field-label">Image URL *</span><input className="field-input" required value={bImg} onChange={(e) => setBImg(e.target.value)} placeholder="https://... or /images/..." /></label>
          <label className="field-group"><span className="field-label">Primary CTA</span><input className="field-input" value={bCtaLabel} onChange={(e) => setBCtaLabel(e.target.value)} /></label>
          <label className="field-group"><span className="field-label">Primary Link</span><input className="field-input" value={bLink} onChange={(e) => setBLink(e.target.value)} /></label>
          <label className="field-group"><span className="field-label">Secondary CTA</span><input className="field-input" value={bSecLabel} onChange={(e) => setBSecLabel(e.target.value)} /></label>
          <label className="field-group"><span className="field-label">Secondary Link</span><input className="field-input" value={bSecLink} onChange={(e) => setBSecLink(e.target.value)} /></label>
          <label className="field-group"><span className="field-label">Sort Order</span><input className="field-input" type="number" value={bOrder} onChange={(e) => setBOrder(e.target.value)} /></label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', minHeight: 42 }}>
            <input type="checkbox" checked={bActive} onChange={(e) => setBActive(e.target.checked)} /> Active
          </label>
          <button type="submit" className="btn btn-primary" style={{ minHeight: 42 }}>
            <Plus size={14} /> {bEditingId ? 'Update Banner' : 'Add Banner'}
          </button>
        </form>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Order</th><th>Preview &amp; Title</th><th>Link</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {banners.length === 0 ? (
                <tr><td colSpan={5} style={{ color: 'var(--umber)', padding: '1rem' }}>No custom banners in Supabase yet — the homepage displays the approved default hero slides.</td></tr>
              ) : (
                banners.map((b) => (
                  <tr key={b.id}>
                    <td>{b.sort_order}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <img src={b.image_url} alt={b.title} style={{ width: 64, height: 36, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--cream-deep)' }} />
                        <div>
                          <strong>{b.title}</strong>
                          {b.eyebrow && <div style={{ fontSize: '0.66rem', color: 'var(--umber)' }}>{b.eyebrow}</div>}
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.72rem' }}>{b.cta_link}</td>
                    <td><span className={`admin-badge ${b.is_active ? 'admin-badge--green' : 'admin-badge--muted'}`}>{b.is_active ? 'Active' : 'Hidden'}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button
                          type="button"
                          className="admin-btn-sm"
                          title="Edit"
                          onClick={() => {
                            setBEditingId(b.id);
                            setBEyebrow(b.eyebrow || '');
                            setBTitle(b.title);
                            setBSub(b.subtitle || '');
                            setBImg(b.image_url);
                            setBCtaLabel(b.cta_label || 'Explore');
                            setBLink(b.cta_link || '/collections');
                            setBSecLabel(b.secondary_label || '');
                            setBSecLink(b.secondary_link || '');
                            setBOrder(String(b.sort_order ?? 0));
                            setBActive(b.is_active);
                          }}
                        ><Edit2 size={12} /></button>
                        <button
                          type="button"
                          className="admin-btn-sm"
                          title={b.is_active ? 'Hide' : 'Show'}
                          onClick={async () => {
                            try {
                              await upsertBanner(session, { ...b, is_active: !b.is_active });
                              onNotify(b.is_active ? 'Banner hidden.' : 'Banner activated.', 'ok');
                              await load();
                            } catch (err) {
                              onNotify(err instanceof Error ? err.message : 'Banner update failed.', 'err');
                            }
                          }}
                        >
                          {b.is_active ? <EyeOff size={12} /> : <Eye size={12} />}
                        </button>
                        <button
                          type="button"
                          className="admin-btn-sm admin-btn-sm--danger"
                          title="Delete"
                          onClick={async () => {
                            if (!window.confirm(`Delete banner "${b.title}"?`)) return;
                            try {
                              await deleteBanner(session, b.id);
                              onNotify('Banner deleted.', 'ok');
                              await load();
                            } catch (err) {
                              onNotify(err instanceof Error ? err.message : 'Delete failed.', 'err');
                            }
                          }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Categories, Subcategories & Product Assignments */}
      <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h2 className="heading-md" style={{ margin: 0 }}>Categories, Subcategories &amp; Ordering</h2>
          {cEditingId && <button type="button" className="admin-btn-sm" onClick={resetCategoryForm}>Cancel Edit</button>}
        </div>
        <form onSubmit={handleSaveCategory} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.65rem', alignItems: 'end' }}>
          <label className="field-group"><span className="field-label">Title *</span><input className="field-input" required value={cTitle} onChange={(e) => setCTitle(e.target.value)} placeholder="e.g. Festive Kurtas" /></label>
          <label className="field-group"><span className="field-label">Slug *</span><input className="field-input" required value={cSlug} onChange={(e) => setCSlug(e.target.value)} placeholder="festive-kurtas" /></label>
          <label className="field-group"><span className="field-label">Description</span><input className="field-input" value={cDesc} onChange={(e) => setCDesc(e.target.value)} placeholder="Short summary" /></label>
          <label className="field-group"><span className="field-label">Image URL</span><input className="field-input" value={cImageUrl} onChange={(e) => setCImageUrl(e.target.value)} placeholder="https://..." /></label>
          <label className="field-group"><span className="field-label">Department</span>
            <select className="field-select" value={cDept} onChange={(e) => setCDept(e.target.value as typeof cDept)}>
              <option value="clothing">Women’s Fashion</option>
              <option value="jewellery">Jewellery</option>
              <option value="accessories">Accessories</option>
            </select>
          </label>
          <label className="field-group"><span className="field-label">Range</span>
            <select className="field-select" value={cDiv} onChange={(e) => setCDiv(e.target.value as typeof cDiv)}>
              <option value="signature">Premium</option>
              <option value="everyday">Regular</option>
              <option value="">None</option>
            </select>
          </label>
          <label className="field-group"><span className="field-label">Parent Category</span>
            <select className="field-select" value={cParentId} onChange={(e) => setCParentId(e.target.value)}>
              <option value="">Top-level</option>
              {categories.filter((c) => c.id !== cEditingId).map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </label>
          <label className="field-group"><span className="field-label">Order</span><input className="field-input" type="number" value={cOrder} onChange={(e) => setCOrder(e.target.value)} /></label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', minHeight: 42 }}>
            <input type="checkbox" checked={cIsActive} onChange={(e) => setCIsActive(e.target.checked)} /> Active
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', minHeight: 42 }}>
            <input type="checkbox" checked={cIsHidden} onChange={(e) => setCIsHidden(e.target.checked)} /> Hidden on storefront
          </label>
          <button type="submit" className="btn btn-primary" style={{ minHeight: 42 }}>
            <Plus size={14} /> {cEditingId ? 'Update' : 'Add'}
          </button>
        </form>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Order</th><th>Category</th><th>Department / Range</th><th>Parent</th><th>Assigned</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {categories.length === 0 ? (
                <tr><td colSpan={7} style={{ color: 'var(--umber)', padding: '1rem' }}>No categories in Supabase yet.</td></tr>
              ) : (
                categories.map((c) => {
                  const parent = c.parent_id ? categories.find((x) => x.id === c.parent_id) : null;
                  const count = products.filter((p) => p.collection_id === c.id).length;
                  const safeToDelete = canSafelyDeleteCategory(count);
                  return (
                    <tr key={c.id}>
                      <td>{c.sort_order}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                          {c.image_url && (
                            <img
                              src={c.image_url}
                              alt={c.title}
                              style={{ width: 32, height: 32, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--cream-deep)', flexShrink: 0 }}
                            />
                          )}
                          <div>
                            <strong>{c.title}</strong>{' '}
                            <span style={{ color: 'var(--umber)', fontSize: '0.7rem' }}>({c.slug})</span>
                          </div>
                        </div>
                      </td>
                      <td>{formatDepartmentLabel(c.department)}{c.division ? ` · ${formatDivisionLabel(c.division)}` : ''}</td>
                      <td style={{ fontSize: '0.72rem', color: 'var(--umber)' }}>{parent?.title || '—'}</td>
                      <td>{count}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                          <span className={`admin-badge ${c.is_active === false ? 'admin-badge--red' : 'admin-badge--green'}`}>
                            {c.is_active === false ? 'Inactive' : 'Active'}
                          </span>
                          <span className={`admin-badge ${c.is_hidden ? 'admin-badge--muted' : 'admin-badge--gold'}`}>
                            {c.is_hidden ? 'Hidden' : 'Visible'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="admin-btn-sm"
                            title="Edit"
                            onClick={() => {
                              setCEditingId(c.id);
                              setCTitle(c.title);
                              setCSlug(c.slug);
                              setCDesc(c.short_description || '');
                              setCImageUrl(c.image_url || '');
                              setCDept(c.department);
                              setCDiv(c.division || '');
                              setCParentId(c.parent_id || '');
                              setCOrder(String(c.sort_order ?? 0));
                              setCIsActive(c.is_active !== false);
                              setCIsHidden(Boolean(c.is_hidden));
                            }}
                          ><Edit2 size={12} /></button>
                          <button
                            type="button"
                            className="admin-btn-sm"
                            title={c.is_active === false ? 'Activate category' : 'Deactivate category'}
                            onClick={async () => {
                              try {
                                await upsertCollection(session, { ...c, is_active: c.is_active === false });
                                onNotify(c.is_active === false ? 'Category activated.' : 'Category deactivated.', 'ok');
                                await load();
                              } catch (err) {
                                onNotify(err instanceof Error ? err.message : 'Update failed.', 'err');
                              }
                            }}
                          >
                            {c.is_active === false ? 'Activate' : 'Deactivate'}
                          </button>
                          <button
                            type="button"
                            className="admin-btn-sm"
                            onClick={async () => {
                              try {
                                await upsertCollection(session, { ...c, is_hidden: !c.is_hidden });
                                onNotify(c.is_hidden ? 'Category visible.' : 'Category hidden.', 'ok');
                                await load();
                              } catch (err) {
                                onNotify(err instanceof Error ? err.message : 'Update failed.', 'err');
                              }
                            }}
                          >
                            {c.is_hidden ? 'Show' : 'Hide'}
                          </button>
                          <button
                            type="button"
                            className="admin-btn-sm admin-btn-sm--danger"
                            disabled={!safeToDelete}
                            title={
                              safeToDelete
                                ? 'Delete unused category'
                                : `Cannot delete: ${count} product(s) assigned`
                            }
                            onClick={async () => {
                              if (!safeToDelete) {
                                onNotify(`Cannot delete "${c.title}" because ${count} product(s) are assigned.`, 'err');
                                return;
                              }
                              if (!window.confirm(`Delete unused category "${c.title}"?`)) return;
                              try {
                                await deleteCollection(session, c.id);
                                onNotify('Category deleted.', 'ok');
                                await load();
                              } catch (err) {
                                onNotify(err instanceof Error ? err.message : 'Cannot delete.', 'err');
                              }
                            }}
                          ><Trash2 size={12} /></button>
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

      {/* 3. Featured, Best Sellers & Quick Category Assignment */}
      {products.length > 0 && (
        <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <h2 className="heading-md" style={{ margin: 0 }}>Featured Products, Best Sellers &amp; Category Assignments</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Product</th><th>Assigned Category</th><th>Featured</th><th>Best Seller</th></tr></thead>
              <tbody>
                {products.filter((p) => !p.is_archived).slice(0, 30).map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong> <span style={{ fontSize: '0.68rem', color: 'var(--umber)' }}>({p.reference_code})</span></td>
                    <td>
                      <select
                        className="field-select"
                        style={{ minHeight: 32, fontSize: '0.72rem', minWidth: 160 }}
                        value={p.collection_id}
                        onChange={async (e) => {
                          try {
                            await reassignProductCategory(session, p.id, e.target.value);
                            onNotify(`Reassigned ${p.reference_code}.`, 'ok');
                            await load();
                          } catch (err) {
                            onNotify(err instanceof Error ? err.message : 'Reassign failed.', 'err');
                          }
                        }}
                      >
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn-sm"
                        onClick={async () => {
                          try {
                            await updateProductFlags(session, p.id, { is_featured: !p.is_featured }, 'product.featured_toggled');
                            onNotify('Featured status updated.', 'ok');
                            await load();
                          } catch (err) {
                            onNotify(err instanceof Error ? err.message : 'Failed.', 'err');
                          }
                        }}
                      >
                        <Star size={12} /> {p.is_featured ? 'Yes' : 'No'}
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn-sm"
                        onClick={async () => {
                          try {
                            await updateProductFlags(session, p.id, { is_best_seller: !p.is_best_seller }, 'product.best_seller_toggled');
                            onNotify('Best Seller status updated.', 'ok');
                            await load();
                          } catch (err) {
                            onNotify(err instanceof Error ? err.message : 'Failed.', 'err');
                          }
                        }}
                      >
                        {p.is_best_seller ? '★ Best Seller' : 'Standard'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Store Settings: Announcement Bar, Return Policy & Locked Online Payment */}
      <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
        <h2 className="heading-md" style={{ margin: 0 }}>Store Settings</h2>

        <div className="admin-toast" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lock size={14} style={{ color: 'var(--champagne)' }} />
            <span><strong>Payment Mode:</strong> Online Payments Only · Cash on Delivery (COD) permanently disabled at DB constraint &amp; RLS layer.</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <select
              className="field-select"
              style={{ minHeight: 34, width: 92 }}
              value={paymentSettings.currency}
              onChange={(e) => setPaymentSettings((p) => ({ ...p, currency: e.target.value, cod_enabled: false, online_only: true }))}
            >
              {['INR', 'GBP', 'USD', 'CAD', 'AUD'].map((cur) => <option key={cur} value={cur}>{cur}</option>)}
            </select>
            <button
              type="button"
              className="admin-btn-sm"
              onClick={async () => {
                try {
                  await savePaymentCurrencySetting(session, paymentSettings.currency);
                  onNotify(`Store currency saved as ${paymentSettings.currency} (COD remains locked OFF).`, 'ok');
                } catch (err) {
                  onNotify(err instanceof Error ? err.message : 'Save failed.', 'err');
                }
              }}
            >
              Save Currency
            </button>
          </div>
        </div>

        {/* Announcement Bar */}
        <div style={{ borderTop: '1px solid var(--cream-deep)', paddingTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <span className="field-label">Announcement Bar</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.65rem', alignItems: 'end' }}>
            <label className="field-group"><span className="field-label">Text</span><input className="field-input" value={announcement.text} onChange={(e) => setAnnouncement((a) => ({ ...a, text: e.target.value }))} placeholder="Complimentary consultation on WhatsApp" /></label>
            <label className="field-group"><span className="field-label">Link</span><input className="field-input" value={announcement.link} onChange={(e) => setAnnouncement((a) => ({ ...a, link: e.target.value }))} /></label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', minHeight: 42 }}>
              <input type="checkbox" checked={announcement.enabled} onChange={(e) => setAnnouncement((a) => ({ ...a, enabled: e.target.checked }))} /> Enabled
            </label>
            <button
              type="button"
              className="btn btn-outline"
              style={{ minHeight: 42 }}
              onClick={async () => {
                try {
                  await saveAnnouncementBarSetting(session, announcement);
                  onNotify('Announcement bar saved.', 'ok');
                } catch (err) {
                  onNotify(err instanceof Error ? err.message : 'Save failed.', 'err');
                }
              }}
            >
              Save Announcement
            </button>
          </div>
        </div>

        {/* Configurable Return Policy */}
        <div style={{ borderTop: '1px solid var(--cream-deep)', paddingTop: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <span className="field-label">Return &amp; Exchange Policy</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
            <label className="field-group"><span className="field-label">Return Window (Days)</span><input className="field-input" type="number" min="0" value={policy.window_days} onChange={(e) => setPolicy((p) => ({ ...p, window_days: Number(e.target.value) || 0 }))} /></label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem' }}><input type="checkbox" checked={policy.allow_returns} onChange={(e) => setPolicy((p) => ({ ...p, allow_returns: e.target.checked }))} /> Allow Returns</label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem' }}><input type="checkbox" checked={policy.allow_exchanges} onChange={(e) => setPolicy((p) => ({ ...p, allow_exchanges: e.target.checked }))} /> Allow Exchanges</label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem' }}><input type="checkbox" checked={policy.custom_orders_returnable} onChange={(e) => setPolicy((p) => ({ ...p, custom_orders_returnable: e.target.checked }))} /> Custom Orders Returnable</label>
          </div>
          <label className="field-group"><span className="field-label">Policy Summary</span><textarea className="field-input" rows={3} value={policy.summary} onChange={(e) => setPolicy((p) => ({ ...p, summary: e.target.value }))} /></label>
          <button
            type="button"
            className="btn btn-primary"
            style={{ alignSelf: 'flex-start' }}
            onClick={async () => {
              try {
                await saveReturnPolicySetting(session, policy);
                onNotify('Return policy saved.', 'ok');
              } catch (err) {
                onNotify(err instanceof Error ? err.message : 'Save failed.', 'err');
              }
            }}
          >
            Save Policy Settings
          </button>
        </div>
      </div>
    </div>
  );
}
