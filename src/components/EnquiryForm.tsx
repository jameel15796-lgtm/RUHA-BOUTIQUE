import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, Send } from 'lucide-react';
import { CREATIONS, SITE_INFO } from '../data/catalog';
import { EASE_SILK } from '../motion/principles';
import { ConfirmationBloom, CraftButton } from './MotionPrimitives';
import { WhatsAppEnquiryButton } from './WhatsAppEnquiryButton';

interface EnquiryFormProps {
  defaultInterest?: string;
  productName?: string;
  preferredSize?: string;
  department?: 'clothing' | 'jewellery' | 'accessories';
  compact?: boolean;
}

interface FieldErrors {
  name?: string;
  phone?: string;
  email?: string;
  country?: string;
  interest?: string;
  message?: string;
}

const INTEREST_OPTIONS = [
  'Suits Collection',
  'Lehengas Collection',
  'Sarees Collection',
  'Jewellery Collection',
  'Fashion Accessories',
  'Bridal & Wedding Consultation',
  'Custom-Made Order',
  'Wholesale Enquiry',
  'General Boutique Enquiry',
  'Specific Creation Preview',
];

function buildDefaultProductMessage(
  productName: string,
  preferredSize: string,
  department: 'clothing' | 'jewellery' | 'accessories',
) {
  const sizePart = department === 'clothing' && preferredSize ? ` (preferred size: ${preferredSize})` : '';
  const detailPart =
    department === 'jewellery'
      ? 'material, finish, dimensions'
      : department === 'accessories'
        ? 'material, finish, dimensions'
        : 'exact fabric, embroidery details';
  return `Hello, I would like to enquire about ${productName}${sizePart}. Could you please confirm ${detailPart}, availability, and pricing?`;
}

function isValidPhone(value: string) {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 16 && /^[+\d\s().-]+$/.test(value);
}

export function EnquiryForm({
  defaultInterest = 'General Boutique Enquiry',
  productName = '',
  preferredSize = '',
  department = 'clothing',
  compact = false,
}: EnquiryFormProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [interest, setInterest] = useState(
    productName ? 'Specific Creation Preview' : defaultInterest,
  );
  const [message, setMessage] = useState(
    productName ? buildDefaultProductMessage(productName, preferredSize, department) : '',
  );
  const [website, setWebsite] = useState(''); // spam honeypot
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverFeedback, setServerFeedback] = useState<{
    message: string;
    referenceId?: string;
    phone?: string;
    whatsappMessage?: string;
    emailDelivery?: string;
  } | null>(null);

  useEffect(() => {
    if (productName) {
      setInterest('Specific Creation Preview');
      setMessage(buildDefaultProductMessage(productName, preferredSize, department));
    }
  }, [productName, preferredSize, department]);

  function validateClient() {
    const errors: FieldErrors = {};
    if (name.trim().length < 2) errors.name = 'Please enter your full name.';
    if (!isValidPhone(phone.trim())) {
      errors.phone =
        'Please enter a valid phone or WhatsApp number (include country code for international enquiries).';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      errors.email = 'Please enter a valid email address, or leave it blank.';
    }
    if (!country.trim()) errors.country = 'Please select your country.';
    if (!interest.trim()) errors.interest = 'Please select an enquiry topic.';
    if (message.trim().length < 10) {
      errors.message = 'Please share a brief note (at least 10 characters).';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateClient()) return;

    setStatus('submitting');
    setServerFeedback(null);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          country: country.trim(),
          interest,
          productName,
          preferredSize,
          message: message.trim(),
          website,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setStatus('error');
        setServerFeedback({
          message:
            data.error || 'We could not submit your enquiry. Please review the form and try again.',
        });
        return;
      }

      const submittedPhone = phone.trim();
      const submittedName = name.trim();
      const submittedCountry = country.trim();
      const submittedMessage = message.trim();
      const whatsappSummary = [
        `Hello RUHA BOUTIQUE,`,
        '',
        `I just submitted an enquiry (Ref: ${data.referenceId}).`,
        '',
        `Name: ${submittedName}`,
        `Phone: ${submittedPhone}`,
        `Country: ${submittedCountry}`,
        productName ? `Product: ${productName}` : `Interest: ${interest}`,
        preferredSize ? `Size: ${preferredSize}` : '',
        `Message: ${submittedMessage}`,
        '',
        `Thank you.`,
      ]
        .filter((line, idx, arr) => {
          if (line === '' && arr[idx - 1] === '') return false;
          return true;
        })
        .join('\n');

      setStatus('success');
      setServerFeedback({
        message: data.message,
        referenceId: data.referenceId,
        phone: submittedPhone,
        whatsappMessage: whatsappSummary,
        emailDelivery: data.emailDelivery,
      });
      setName('');
      setPhone('');
      setEmail('');
      setCountry('');
      setMessage('');
      setFieldErrors({});
    } catch {
      setStatus('error');
      setServerFeedback({
        message:
          'Unable to reach the enquiry backend server right now. When running locally, ensure the API server is active (`npm run start` or `npm run dev:api`).',
      });
    }
  }

  if (status === 'success' && serverFeedback) {
    const pairingSuggestions = CREATIONS.filter((item) => {
      if (!item.featured) return false;
      if (productName && item.name === productName) return false;
      return department === 'clothing'
        ? item.department !== 'clothing'
        : item.department === 'clothing';
    }).slice(0, 2);

    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EASE_SILK }}
        role="status"
        aria-live="polite"
        style={{
          padding: compact ? '2rem' : '2.75rem',
          backgroundColor: 'var(--cream)',
          border: '1px solid var(--cream-deep)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.15rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', color: 'var(--success)' }}>
          <ConfirmationBloom>
            <CheckCircle2 size={28} strokeWidth={1.5} />
          </ConfirmationBloom>
          <h3 className="heading-md" style={{ color: 'var(--espresso)' }}>
            Enquiry Recorded
          </h3>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem 1.75rem' }}>
          {serverFeedback.referenceId && (
            <p className="caption-meta" style={{ color: 'var(--wine)' }}>
              Reference ID: {serverFeedback.referenceId}
            </p>
          )}
          {serverFeedback.phone && (
            <p className="caption-meta" style={{ color: 'var(--espresso-soft)' }}>
              Contact Number: {serverFeedback.phone}
            </p>
          )}
        </div>
        <p className="prose-body">{serverFeedback.message}</p>
        {serverFeedback.emailDelivery !== 'sent' && (
          <div className="preview-notice-bar">
            <Info size={18} strokeWidth={1.5} style={{ flexShrink: 0, marginTop: 2, color: 'var(--champagne)' }} />
            <p style={{ fontSize: 'var(--text-xs)' }}>
              <strong>Assistance note:</strong> Your enquiry reference has been recorded. For the
              fastest response from our boutique concierge, you may also continue directly on
              WhatsApp below.
            </p>
          </div>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'flex-start' }}>
          {serverFeedback.whatsappMessage && (
            <WhatsAppEnquiryButton
              message={serverFeedback.whatsappMessage}
              label="Continue on WhatsApp"
              variant="whatsapp"
              subjectTitle={productName || 'Submitted Enquiry'}
            />
          )}
          <CraftButton
            type="button"
            variant="outline"
            onClick={() => {
              setStatus('idle');
              setServerFeedback(null);
            }}
          >
            Send Another Enquiry
          </CraftButton>
        </div>

        {/* Optional complementary styling suggestions — never interrupts WhatsApp continuation */}
        {pairingSuggestions.length > 0 && (
          <div
            aria-label="Optional styling suggestions"
            style={{
              marginTop: '0.5rem',
              paddingTop: '1.15rem',
              borderTop: '1px solid var(--cream-deep)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            <p className="caption-meta" style={{ fontSize: '0.62rem', color: 'var(--champagne)' }}>
              {department === 'clothing'
                ? 'Optional Pairing — Jewellery & Accessories'
                : 'Optional Pairing — Women’s Fashion'}
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: '0.75rem',
              }}
            >
              {pairingSuggestions.map((item) => (
                <Link
                  key={item.id}
                  to={`/product/${item.slug}`}
                  className="touch-zoom-trigger"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '56px 1fr',
                    gap: '0.75rem',
                    alignItems: 'center',
                    padding: '0.5rem',
                    backgroundColor: 'var(--ivory)',
                    border: '1px solid var(--cream-deep)',
                  }}
                >
                  <div className="frame-3-4 touch-zoom-frame" style={{ width: 56, borderRadius: '6px' }}>
                    <img
                      src={item.images[0].src}
                      alt={item.images[0].alt}
                      loading="lazy"
                      className="frame-cover-img touch-zoom-img"
                    />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <p
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '0.9rem',
                        lineHeight: 1.25,
                        color: 'var(--espresso)',
                      }}
                    >
                      {item.name}
                    </p>
                    <span className="caption-meta" style={{ fontSize: '0.56rem', color: 'var(--umber)' }}>
                      View piece · Price on enquiry
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
      {/* Honeypot trap */}
      <div style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true">
        <label htmlFor="enquiry-website">Leave blank</label>
        <input
          id="enquiry-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {/* Row 1: Full Name (Required) & Phone / WhatsApp Number (Required) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
        }}
      >
        <div className="field-group">
          <label htmlFor="enquiry-name" className="field-label">
            Full Name *
          </label>
          <input
            id="enquiry-name"
            type="text"
            autoComplete="name"
            required
            className={`field-input ${fieldErrors.name ? 'field-input--error' : ''}`}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
            }}
            placeholder="Your name"
          />
          {fieldErrors.name && (
            <span className="field-error" role="alert">
              {fieldErrors.name}
            </span>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="enquiry-phone" className="field-label">
            Phone / WhatsApp Number *
          </label>
          <input
            id="enquiry-phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            required
            className={`field-input ${fieldErrors.phone ? 'field-input--error' : ''}`}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: undefined }));
            }}
            placeholder="+44 7700 900077 / +91 98765 43210"
          />
          {fieldErrors.phone ? (
            <span className="field-error" role="alert">
              {fieldErrors.phone}
            </span>
          ) : (
            <span className="field-hint">
              Required so our team can reach you directly regarding sizing, pricing, and availability.
            </span>
          )}
        </div>
      </div>

      {/* Row 2: Email (Optional) & Country (Required) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
        }}
      >
        <div className="field-group">
          <label htmlFor="enquiry-email" className="field-label">
            Email Address <span style={{ color: 'var(--umber-light)', fontWeight: 400 }}>(Optional)</span>
          </label>
          <input
            id="enquiry-email"
            type="email"
            autoComplete="email"
            className={`field-input ${fieldErrors.email ? 'field-input--error' : ''}`}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
            }}
            placeholder="you@example.com (optional)"
          />
          {fieldErrors.email && (
            <span className="field-error" role="alert">
              {fieldErrors.email}
            </span>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="enquiry-country" className="field-label">
            Country *
          </label>
          <select
            id="enquiry-country"
            required
            className={`field-select ${fieldErrors.country ? 'field-select--error' : ''}`}
            value={country}
            onChange={(e) => {
              setCountry(e.target.value);
              if (fieldErrors.country) setFieldErrors((p) => ({ ...p, country: undefined }));
            }}
          >
            <option value="">Select country</option>
            {SITE_INFO.regions.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
          {fieldErrors.country && (
            <span className="field-error" role="alert">
              {fieldErrors.country}
            </span>
          )}
        </div>
      </div>

      {/* Row 3: Collection / Interest */}
      <div className="field-group">
        <label htmlFor="enquiry-interest" className="field-label">
          Product or Collection Interest *
        </label>
        <select
          id="enquiry-interest"
          required
          className={`field-select ${fieldErrors.interest ? 'field-select--error' : ''}`}
          value={interest}
          onChange={(e) => {
            setInterest(e.target.value);
            if (fieldErrors.interest) setFieldErrors((p) => ({ ...p, interest: undefined }));
          }}
        >
          {INTEREST_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {fieldErrors.interest && (
          <span className="field-error" role="alert">
            {fieldErrors.interest}
          </span>
        )}
      </div>

      {productName && (
        <div className="preview-notice-bar">
          <Info size={16} strokeWidth={1.5} style={{ flexShrink: 0, marginTop: 3, color: 'var(--champagne)' }} />
          <p style={{ fontSize: 'var(--text-xs)' }}>
            Enquiring about: <strong>{productName}</strong>
            {department === 'clothing' && preferredSize ? ` — Preferred size: ${preferredSize}` : ''}.{' '}
            {department === 'clothing'
              ? 'Exact fabric, embroidery specification, pricing, and availability will be confirmed directly.'
              : 'Exact material, finish, dimensions, pricing, and availability will be confirmed directly.'}
          </p>
        </div>
      )}

      <div className="field-group">
        <label htmlFor="enquiry-message" className="field-label">
          Message *
        </label>
        <textarea
          id="enquiry-message"
          required
          className={`field-textarea ${fieldErrors.message ? 'field-textarea--error' : ''}`}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (fieldErrors.message) setFieldErrors((p) => ({ ...p, message: undefined }));
          }}
          placeholder="Tell us about your occasion, preferred collection, sizing questions, or timeline."
        />
        {fieldErrors.message && (
          <span className="field-error" role="alert">
            {fieldErrors.message}
          </span>
        )}
      </div>

      {status === 'error' && serverFeedback && (
        <div
          role="alert"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.65rem',
            padding: '0.9rem 1rem',
            backgroundColor: 'rgba(125, 41, 48, 0.08)',
            borderLeft: '2px solid var(--error)',
            color: 'var(--error)',
            fontSize: 'var(--text-sm)',
          }}
        >
          <AlertCircle size={18} strokeWidth={1.5} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{serverFeedback.message}</span>
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
        <CraftButton type="submit" variant="primary" disabled={status === 'submitting'}>
          <span>{status === 'submitting' ? 'Sending Enquiry...' : 'Submit Enquiry'}</span>
          <Send size={14} strokeWidth={1.5} />
        </CraftButton>
        <p className="field-hint">
          Phone number is required; email is optional. Submitted securely via <code>/api/enquiries</code>.
        </p>
      </div>
    </form>
  );
}
