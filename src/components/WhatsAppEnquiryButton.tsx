import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, ExternalLink, Info, MessageCircle, X } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import {
  buildWhatsAppUrl,
  buildWhatsAppWebFallbackUrl,
  isMobileWhatsAppClient,
  resolveWhatsAppNumber,
} from '../config/whatsapp';
import { EASE_SILK, SPRING_SNAPPY, SQUASH_STRETCH_TAP } from '../motion/principles';
import { ConfirmationBloom } from './MotionPrimitives';

interface WhatsAppEnquiryButtonProps {
  message: string;
  label?: string;
  compactLabel?: string;
  variant?: 'whatsapp' | 'outline' | 'card' | 'primary';
  fullWidth?: boolean;
  subjectTitle?: string;
  className?: string;
}

export function WhatsAppEnquiryButton({
  message,
  label = 'Enquire on WhatsApp',
  compactLabel,
  variant = 'whatsapp',
  fullWidth = false,
  subjectTitle = 'Product Enquiry',
  className = '',
}: WhatsAppEnquiryButtonProps) {
  const siteConfig = useSiteConfig();
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeNumber = resolveWhatsAppNumber(siteConfig.whatsapp);
  const waUrl = buildWhatsAppUrl(activeNumber, message);
  const webFallbackUrl = buildWhatsAppWebFallbackUrl(activeNumber, message);
  const isMobile = isMobileWhatsAppClient();

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  const baseStyle: React.CSSProperties =
    variant === 'card'
      ? {
          width: '100%',
          minHeight: 38,
          padding: '0.5rem 0.65rem',
          fontSize: '0.64rem',
          fontWeight: 500,
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          border: '1px solid rgba(43, 29, 23, 0.28)',
          backgroundColor: 'transparent',
          color: 'var(--espresso)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.35rem',
          whiteSpace: 'nowrap',
        }
      : {
          width: fullWidth ? '100%' : undefined,
        };

  const buttonClass =
    variant === 'card'
      ? `wa-btn-card ${className}`
      : variant === 'primary'
        ? `btn btn-primary ${className}`
        : variant === 'outline'
          ? `btn btn-outline ${className}`
          : `btn btn-whatsapp ${className}`;

  const content = (
    <>
      <MessageCircle size={variant === 'card' ? 13 : 15} strokeWidth={1.6} style={{ flexShrink: 0 }} />
      {compactLabel ? (
        <>
          <span className="wa-label-desktop">{label}</span>
          <span className="wa-label-mobile">{compactLabel}</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </>
  );

  // Direct synchronous anchor navigation — zero async delay, zero popup blocking.
  // Mobile navigates in the same tab so iOS Safari / Android Chrome trigger the OS app prompt
  // without spawning a blank intermediate tab; desktop opens WhatsApp Web in a new tab.
  if (waUrl) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', width: fullWidth || variant === 'card' ? '100%' : undefined }}>
        <motion.a
          href={waUrl}
          target={isMobile ? undefined : '_blank'}
          rel={isMobile ? undefined : 'noopener noreferrer'}
          className={buttonClass}
          style={baseStyle}
          whileTap={SQUASH_STRETCH_TAP}
          transition={SPRING_SNAPPY}
          aria-label={`${label} for ${subjectTitle}`}
        >
          {content}
        </motion.a>

        {webFallbackUrl && variant !== 'card' && (
          <a
            href={webFallbackUrl}
            target={isMobile ? undefined : '_blank'}
            rel={isMobile ? undefined : 'noopener noreferrer'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: fullWidth ? 'center' : 'flex-start',
              gap: '0.3rem',
              fontSize: '0.68rem',
              color: 'var(--umber)',
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
            }}
          >
            <span>Open via WhatsApp Web fallback</span>
            <ExternalLink size={11} strokeWidth={1.5} />
          </a>
        )}
      </div>
    );
  }

  // When no valid number is configured, never open an invalid `wa.me/` link —
  // show an honest setup notice with the exact prepared message.
  return (
    <>
      <motion.button
        type="button"
        onClick={() => setModalOpen(true)}
        className={buttonClass}
        style={baseStyle}
        whileTap={SQUASH_STRETCH_TAP}
        transition={SPRING_SNAPPY}
      >
        {content}
      </motion.button>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="wa-setup-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setModalOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 180,
              backgroundColor: 'rgba(29, 19, 15, 0.65)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem',
            }}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.3, ease: EASE_SILK }}
              style={{
                width: '100%',
                maxWidth: 520,
                backgroundColor: 'var(--ivory)',
                color: 'var(--espresso)',
                padding: 'clamp(1.35rem, 3.5vw, 2rem)',
                boxShadow: 'var(--shadow-panel)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <h2 id="wa-setup-title" className="heading-md" style={{ fontSize: 'var(--text-lg)' }}>
                  WhatsApp Enquiry — {subjectTitle}
                </h2>
                <button
                  type="button"
                  aria-label="Close WhatsApp enquiry dialog"
                  onClick={() => setModalOpen(false)}
                  style={{ width: 38, height: 38, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                >
                  <X size={19} strokeWidth={1.5} />
                </button>
              </div>

              <div className="preview-notice-bar" style={{ padding: '0.85rem 1rem' }}>
                <Info size={16} strokeWidth={1.5} style={{ flexShrink: 0, marginTop: 2, color: 'var(--champagne)' }} />
                <p style={{ fontSize: 'var(--text-xs)' }}>
                  <strong>No WhatsApp Business number is configured yet.</strong> Enter your
                  official number (with country code) in <code>src/config/whatsapp.ts</code> or set{' '}
                  <code>BOUTIQUE_WHATSAPP</code> in <code>.env</code> and restart the server so this
                  button becomes a direct <code>https://wa.me/…</code> link.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <span className="field-label" style={{ fontSize: '0.68rem' }}>
                  Prepared Message Preview
                </span>
                <pre
                  style={{
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'var(--font-sans)',
                    fontSize: 'var(--text-xs)',
                    lineHeight: 1.55,
                    backgroundColor: 'var(--cream)',
                    border: '1px solid var(--cream-deep)',
                    padding: '0.9rem 1rem',
                    color: 'var(--espresso-soft)',
                    margin: 0,
                  }}
                >
                  {message}
                </pre>
                <p className="field-hint">
                  Customers always review and press Send themselves inside WhatsApp.
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.25rem' }}>
                <motion.button
                  type="button"
                  onClick={handleCopy}
                  className="btn btn-outline"
                  style={{ flex: '1 1 160px', minHeight: 44 }}
                  whileTap={SQUASH_STRETCH_TAP}
                >
                  {copied ? (
                    <>
                      <ConfirmationBloom>
                        <Check size={14} strokeWidth={2} />
                      </ConfirmationBloom>
                      <span>Copied Message</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} strokeWidth={1.5} />
                      <span>Copy Message</span>
                    </>
                  )}
                </motion.button>

                <Link
                  to="/contact"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-primary"
                  style={{ flex: '1 1 160px', minHeight: 44 }}
                >
                  Use Enquiry Form
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
