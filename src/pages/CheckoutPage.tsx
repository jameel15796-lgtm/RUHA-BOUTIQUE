import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Lock, ShieldCheck, ShoppingBag, Trash2, User } from 'lucide-react';
import { SITE_INFO } from '../data/catalog';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/EnquiryBagContext';
import {
  findVariantForSize,
  formatPriceMinor,
  getDisplaySizeLabel,
  getEffectiveSaleMode,
  isProductOnlinePurchasable,
  resolveProductPrice,
  resolveProductStock,
} from '../lib/commerce';
import {
  createCheckoutSession,
  getConfiguredPaymentProvider,
  isOnlineCheckoutConfigured,
} from '../lib/checkout';
import type { CheckoutCustomerDetails } from '../types/commerce';
import { getAbsoluteProductUrl, WHATSAPP_CONFIG } from '../config/whatsapp';
import { PageTransition } from '../components/MotionPrimitives';
import { WhatsAppEnquiryButton } from '../components/WhatsAppEnquiryButton';

const INITIAL_CUSTOMER: CheckoutCustomerDetails = {
  fullName: '',
  phone: '',
  email: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  stateRegion: '',
  postalCode: '',
  country: 'India',
  notes: '',
};

export function CheckoutPage() {
  const { isAuthenticated, profile, authConfigured } = useAuth();
  const { findById, source } = useCatalog();
  const { items, count, removeBagItem } = useCart();
  const [customer, setCustomer] = useState<CheckoutCustomerDetails>(INITIAL_CUSTOMER);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Checkout — RUHA BOUTIQUE';
  }, []);

  useEffect(() => {
    if (!profile) return;
    setCustomer((prev) => ({
      ...prev,
      fullName: prev.fullName || profile.fullName || '',
      email: prev.email || profile.email || '',
      phone: prev.phone || profile.phone || '',
    }));
  }, [profile]);

  const paymentsConfigured = isOnlineCheckoutConfigured();
  const paymentProvider = getConfiguredPaymentProvider();

  const resolvedLines = useMemo(
    () =>
      items
        .map((entry) => {
          const product = findById(entry.id);
          if (!product) return null;
          const variant = findVariantForSize(product, entry.size);
          const price = resolveProductPrice(product, entry.size);
          const stock = resolveProductStock(product, entry.size);
          const saleMode = getEffectiveSaleMode(product);
          const purchasable = isProductOnlinePurchasable(product, entry.size);
          const lineTotalMinor =
            price.priceMinor !== null ? price.priceMinor * entry.quantity : null;
          return {
            entry,
            product,
            variant,
            price,
            stock,
            saleMode,
            purchasable,
            lineTotalMinor,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    [items, findById],
  );

  const subtotalsByCurrency = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of resolvedLines) {
      if (row.lineTotalMinor !== null) {
        map.set(
          row.price.currencyCode,
          (map.get(row.price.currencyCode) || 0) + row.lineTotalMinor,
        );
      }
    }
    return Array.from(map.entries()).map(([code, minor]) => ({
      code,
      formatted: formatPriceMinor(minor, code) || `${code} ${(minor / 100).toFixed(2)}`,
    }));
  }, [resolvedLines]);

  const enquiryOnlyCount = resolvedLines.filter((r) => !r.purchasable).length;
  const allReadyForGateway =
    isAuthenticated && paymentsConfigured && resolvedLines.length > 0 && enquiryOnlyCount === 0;

  const whatsappOrderMessage = [
    `Hello ${WHATSAPP_CONFIG.brandName},`,
    '',
    `I would like to confirm the following order / enquiry (${count} ${count === 1 ? 'item' : 'items'}):`,
    '',
    ...resolvedLines.map(({ entry, product, price }, idx) => {
      const sizeText = entry.size ? ` · Size: ${getDisplaySizeLabel(entry.size)}` : '';
      const priceText = price.formatted ? ` · ${price.formatted}` : ' · Price on enquiry';
      return `${idx + 1}. ${product.name} [${product.referenceCode}]${sizeText} · Qty: ${entry.quantity}${priceText}\n   ${getAbsoluteProductUrl(product.slug)}`;
    }),
    '',
    ...(subtotalsByCurrency.length > 0
      ? [`Subtotal (priced items): ${subtotalsByCurrency.map((s) => s.formatted).join(' + ')}`, '']
      : []),
    ...(customer.fullName ? [`Name: ${customer.fullName}`] : []),
    ...(customer.phone ? [`Phone: ${customer.phone}`] : []),
    ...(customer.addressLine1
      ? [
          `Delivery Address: ${[
            customer.addressLine1,
            customer.addressLine2,
            customer.city,
            customer.stateRegion,
            customer.postalCode,
            customer.country,
          ]
            .filter(Boolean)
            .join(', ')}`,
        ]
      : []),
    ...(customer.notes ? [`Notes: ${customer.notes}`] : []),
    '',
    'Please confirm final price, stock, tailoring, shipping cost, and payment instructions.',
  ].join('\n');

  const updateField = (key: keyof CheckoutCustomerDetails, value: string) => {
    setCustomer((prev) => ({ ...prev, [key]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');

    if (!isAuthenticated) {
      setErrorMsg('Please register or sign in with Email OTP verification before placing an order.');
      return;
    }

    if (customer.fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    const phoneDigits = customer.phone.replace(/\D/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 16) {
      setErrorMsg('Please enter a valid phone / WhatsApp number.');
      return;
    }
    if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(customer.email.trim())) {
      setErrorMsg('Please enter a valid email address or leave it blank.');
      return;
    }
    if (!customer.addressLine1.trim() || !customer.city.trim() || !customer.postalCode.trim()) {
      setErrorMsg('Please complete your street address, city, and postal code.');
      return;
    }

    setSubmitting(true);
    const result = await createCheckoutSession(
      customer,
      resolvedLines.map((row) => ({
        productId: row.product.id,
        supabaseProductId: row.product.supabaseProductId,
        variantId: row.variant?.id,
        referenceCode: row.product.referenceCode,
        name: row.product.name,
        size: row.entry.size,
        quantity: row.entry.quantity,
        unitPriceMinor: row.price.priceMinor,
        currencyCode: row.price.currencyCode,
      })),
    );
    setSubmitting(false);

    if (result.ok && result.redirectUrl) {
      window.location.assign(result.redirectUrl);
      return;
    }

    setStatusMsg(result.message);
  };

  return (
    <PageTransition>
      <section className="section-compact surface-ivory">
        <div className="container" style={{ maxWidth: '1120px' }}>
          <div style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <p className="eyebrow eyebrow--dark">Checkout</p>
            <h1 className="heading-xl">Review &amp; Order Details</h1>
            <p className="prose-body" style={{ maxWidth: '58ch' }}>
              Review your selected sizes, quantities, and shipping details. Online payments will
              process only once the payment gateway and verified live inventory are connected.
            </p>
          </div>

          {resolvedLines.length === 0 ? (
            <div
              style={{
                backgroundColor: 'var(--cream)',
                border: '1px solid var(--cream-deep)',
                padding: '3rem 1.5rem',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1rem',
              }}
            >
              <ShoppingBag size={28} strokeWidth={1.3} style={{ color: 'var(--stone)' }} />
              <h2 className="heading-md">Your bag is empty</h2>
              <p className="prose-body" style={{ maxWidth: '38ch' }}>
                Explore our collections to add products before proceeding to checkout.
              </p>
              <Link to="/collections" className="btn btn-primary">
                Explore Collections
              </Link>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
                gap: 'clamp(1.75rem, 4vw, 3rem)',
                alignItems: 'start',
              }}
            >
              {/* Left: Shipping & Payment Form */}
              <form
                onSubmit={handleCheckoutSubmit}
                style={{
                  backgroundColor: 'var(--cream)',
                  border: '1px solid var(--cream-deep)',
                  padding: 'clamp(1.5rem, 3vw, 2.25rem)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                }}
              >
                <h2 className="heading-md">Delivery Details</h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
                  <label className="field-group">
                    <span className="field-label">Full Name *</span>
                    <input
                      className="field-input"
                      type="text"
                      required
                      value={customer.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="Your full name"
                    />
                  </label>
                  <label className="field-group">
                    <span className="field-label">Phone / WhatsApp *</span>
                    <input
                      className="field-input"
                      type="tel"
                      required
                      value={customer.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="+91 ..."
                    />
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
                  <label className="field-group">
                    <span className="field-label">Email (Optional)</span>
                    <input
                      className="field-input"
                      type="email"
                      value={customer.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="name@example.com"
                    />
                  </label>
                  <label className="field-group">
                    <span className="field-label">Country *</span>
                    <select
                      className="field-select"
                      value={customer.country}
                      onChange={(e) => updateField('country', e.target.value)}
                    >
                      {SITE_INFO.regions.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="field-group">
                  <span className="field-label">Address Line 1 *</span>
                  <input
                    className="field-input"
                    type="text"
                    required
                    value={customer.addressLine1}
                    onChange={(e) => updateField('addressLine1', e.target.value)}
                    placeholder="House / flat number, street"
                  />
                </label>

                <label className="field-group">
                  <span className="field-label">Address Line 2 (Optional)</span>
                  <input
                    className="field-input"
                    type="text"
                    value={customer.addressLine2}
                    onChange={(e) => updateField('addressLine2', e.target.value)}
                    placeholder="Apartment, landmark"
                  />
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.85rem' }}>
                  <label className="field-group">
                    <span className="field-label">City *</span>
                    <input
                      className="field-input"
                      type="text"
                      required
                      value={customer.city}
                      onChange={(e) => updateField('city', e.target.value)}
                    />
                  </label>
                  <label className="field-group">
                    <span className="field-label">State / Region</span>
                    <input
                      className="field-input"
                      type="text"
                      value={customer.stateRegion}
                      onChange={(e) => updateField('stateRegion', e.target.value)}
                    />
                  </label>
                  <label className="field-group">
                    <span className="field-label">Postal Code *</span>
                    <input
                      className="field-input"
                      type="text"
                      required
                      value={customer.postalCode}
                      onChange={(e) => updateField('postalCode', e.target.value)}
                    />
                  </label>
                </div>

                <label className="field-group">
                  <span className="field-label">Tailoring / Order Notes (Optional)</span>
                  <textarea
                    className="field-input"
                    rows={3}
                    value={customer.notes}
                    onChange={(e) => updateField('notes', e.target.value)}
                    placeholder="Preferred length, custom sizing requests, or delivery notes"
                  />
                </label>

                {errorMsg && (
                  <div className="preview-notice-bar" role="alert" style={{ borderColor: 'var(--error)' }}>
                    <AlertCircle size={16} style={{ color: 'var(--error)', flexShrink: 0 }} />
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--error)', margin: 0 }}>{errorMsg}</p>
                  </div>
                )}

                {statusMsg && (
                  <div className="preview-notice-bar" role="status">
                    <ShieldCheck size={16} style={{ color: 'var(--champagne)', flexShrink: 0 }} />
                    <p style={{ fontSize: 'var(--text-xs)', margin: 0 }}>{statusMsg}</p>
                  </div>
                )}

                {/* Customer Account Requirement Gate */}
                <div
                  style={{
                    backgroundColor: 'var(--ivory)',
                    border: `1px solid ${isAuthenticated ? 'var(--success)' : 'var(--champagne)'}`,
                    padding: '0.85rem 1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    flexWrap: 'wrap',
                    fontSize: '0.74rem',
                  }}
                >
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--espresso)' }}>
                    <User size={15} style={{ color: isAuthenticated ? 'var(--success)' : 'var(--champagne)', flexShrink: 0 }} />
                    <span>
                      {isAuthenticated
                        ? `Signed in as ${profile?.email} (Email OTP verified)`
                        : authConfigured
                          ? 'Register or sign in with Email OTP before placing an order.'
                          : 'Customer login (Email OTP via Supabase Auth) is required before live orders.'}
                    </span>
                  </div>
                  {!isAuthenticated && (
                    <Link
                      to="/account?redirect=/checkout"
                      className="btn btn-outline"
                      style={{ minHeight: 34, padding: '0.3rem 0.75rem', fontSize: '0.62rem' }}
                    >
                      Sign In / Register
                    </Link>
                  )}
                </div>

                {/* Honest Payment Status Banner (Online Only — NO COD) */}
                <div
                  style={{
                    backgroundColor: 'var(--ivory)',
                    border: '1px solid var(--stone)',
                    padding: '0.9rem 1rem',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.6rem',
                    fontSize: '0.74rem',
                    color: 'var(--espresso-soft)',
                    lineHeight: 1.55,
                  }}
                >
                  <Lock size={15} style={{ color: 'var(--champagne)', marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <strong style={{ color: 'var(--espresso)' }}>
                      {allReadyForGateway
                        ? `Online Payment Only (${paymentProvider === 'stripe' ? 'Stripe' : 'Razorpay'}) — No Cash on Delivery`
                        : 'Online Payment Only — No Cash on Delivery (COD)'}
                    </strong>
                    <p style={{ margin: '0.2rem 0 0' }}>
                      {allReadyForGateway
                        ? 'Prices and stock are re-verified on the server before opening the payment gateway. Orders are marked paid only after verified gateway confirmation.'
                        : source === 'local_preview'
                          ? 'Payment gateway is pending integration and current prices are temporary editable demo INR prices. No payment is collected here — confirm via WhatsApp below.'
                          : enquiryOnlyCount > 0
                            ? `${enquiryOnlyCount} item(s) require live price/stock verification before online payment.`
                            : 'Sign in and connect payment gateway credentials to enable online checkout.'}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', paddingTop: '0.25rem' }}>
                  {allReadyForGateway && (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn btn-primary"
                      style={{ width: '100%' }}
                    >
                      {submitting ? 'Preparing Secure Checkout…' : 'Continue to Payment'}
                    </button>
                  )}

                  <WhatsAppEnquiryButton
                    message={whatsappOrderMessage}
                    label="Confirm Order / Enquiry on WhatsApp"
                    variant="whatsapp"
                    fullWidth
                    subjectTitle="Checkout Order Summary"
                  />
                </div>
              </form>

              {/* Right: Order Summary */}
              <aside
                style={{
                  backgroundColor: 'var(--ivory-elevated)',
                  border: '1px solid var(--cream-deep)',
                  padding: 'clamp(1.25rem, 3vw, 1.85rem)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                }}
              >
                <h2 className="heading-md">Order Summary ({count})</h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {resolvedLines.map(({ entry, product, price, stock, purchasable, lineTotalMinor }) => (
                    <div
                      key={entry.key}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '60px 1fr auto',
                        gap: '0.75rem',
                        paddingBottom: '0.85rem',
                        borderBottom: '1px solid var(--cream-deep)',
                        alignItems: 'start',
                      }}
                    >
                      <div className="frame-3-4" style={{ width: 60, borderRadius: '6px', overflow: 'hidden' }}>
                        <img
                          src={product.images[0].src}
                          alt={product.images[0].alt}
                          className="frame-cover-img"
                        />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <Link
                          to={`/product/${product.slug}`}
                          style={{ fontFamily: 'var(--font-serif)', fontSize: '0.95rem', color: 'var(--espresso)', lineHeight: 1.25 }}
                        >
                          {product.name}
                        </Link>
                        <p style={{ fontSize: '0.68rem', color: 'var(--umber)', margin: '0.2rem 0 0' }}>
                          {entry.size ? `Size: ${getDisplaySizeLabel(entry.size)} · ` : ''}
                          Qty: {entry.quantity}
                        </p>
                        {!purchasable && (
                          <p style={{ fontSize: '0.62rem', color: 'var(--wine)', margin: '0.15rem 0 0' }}>
                            {stock.label}
                          </p>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: price.formatted ? 'var(--espresso)' : 'var(--wine)', whiteSpace: 'nowrap' }}>
                          {lineTotalMinor !== null
                            ? formatPriceMinor(lineTotalMinor, price.currencyCode)
                            : 'Enquiry'}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeBagItem(entry.key)}
                          aria-label={`Remove ${product.name}`}
                          style={{ color: 'var(--umber-light)' }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: 'var(--text-sm)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--espresso)' }}>
                    <span>Subtotal (priced items)</span>
                    <strong>
                      {subtotalsByCurrency.length > 0
                        ? subtotalsByCurrency.map((s) => s.formatted).join(' + ')
                        : 'Pending'}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--umber)', fontSize: 'var(--text-xs)' }}>
                    <span>Payment Method</span>
                    <span>Online Only (No COD)</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--umber)', fontSize: 'var(--text-xs)' }}>
                    <span>Returns &amp; Exchanges</span>
                    <Link to="/shipping-and-returns" style={{ color: 'var(--wine)', textDecoration: 'underline', textUnderlineOffset: '2px' }}>
                      View Policy
                    </Link>
                  </div>
                  {enquiryOnlyCount > 0 && (
                    <p style={{ fontSize: '0.68rem', color: 'var(--umber-light)', margin: '0.25rem 0 0' }}>
                      {enquiryOnlyCount} item(s) await verified pricing/stock confirmation before payment.
                    </p>
                  )}
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
