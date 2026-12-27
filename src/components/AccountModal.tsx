import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, MessageCircle, ShoppingBag, User, X } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useEnquiryBag } from '../context/EnquiryBagContext';
import { useAuth } from '../context/AuthContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import {
  buildWhatsAppCollectionMessage,
  buildWhatsAppUrl,
  getAbsoluteCurrentUrl,
  resolveWhatsAppNumber,
} from '../config/whatsapp';
import { EASE_SILK } from '../motion/principles';

export function AccountModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { savedIds, setDrawerOpen: setWishlistOpen } = useWishlist();
  const { count: bagCount, setDrawerOpen: setBagOpen } = useEnquiryBag();
  const { isAuthenticated, profile } = useAuth();
  const siteConfig = useSiteConfig();

  const waNumber = resolveWhatsAppNumber(siteConfig.whatsapp);
  const waUrl = buildWhatsAppUrl(
    waNumber,
    buildWhatsAppCollectionMessage('RUHA BOUTIQUE Client Concierge', getAbsoluteCurrentUrl()),
  );

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="drawer-backdrop"
          style={{ alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.26, ease: EASE_SILK }}
            className="account-modal"
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <span className="account-modal__icon">
                  <User size={18} strokeWidth={1.5} />
                </span>
                <div>
                  <h2 id="account-modal-title" className="heading-md" style={{ fontSize: 'var(--text-lg)' }}>
                    Client Concierge
                  </h2>
                  <p className="caption-meta" style={{ fontSize: '0.6rem', color: 'var(--champagne)' }}>
                    {isAuthenticated ? profile?.email || 'Signed In' : 'Sign In / Register Required to Order'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close account menu"
                onClick={onClose}
                style={{ width: 36, height: 36, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={19} strokeWidth={1.5} />
              </button>
            </div>

            <p className="prose-body" style={{ fontSize: 'var(--text-xs)', lineHeight: 1.65 }}>
              {isAuthenticated
                ? 'Your account is verified via Email OTP. View orders, track payments, or submit return/exchange requests from your account page.'
                : 'Register or sign in with your email address (verified via OTP) and mobile number before placing an online order.'}
            </p>

            <div className="account-modal__actions">
              <button
                type="button"
                className="account-modal__tile"
                onClick={() => {
                  onClose();
                  setWishlistOpen(true);
                }}
              >
                <Heart size={16} strokeWidth={1.5} style={{ color: 'var(--wine)' }} />
                <div>
                  <strong>Saved Pieces</strong>
                  <span>{savedIds.length} saved in browser</span>
                </div>
              </button>

              <button
                type="button"
                className="account-modal__tile"
                onClick={() => {
                  onClose();
                  setBagOpen(true);
                }}
              >
                <ShoppingBag size={16} strokeWidth={1.5} style={{ color: 'var(--espresso)' }} />
                <div>
                  <strong>Enquiry Bag</strong>
                  <span>{bagCount} selected for consultation</span>
                </div>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <Link
                to="/account"
                onClick={onClose}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                {isAuthenticated ? 'Open My Account & Orders' : 'Sign In / Register (Email OTP)'}
              </Link>
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                  style={{ width: '100%' }}
                >
                  <MessageCircle size={15} strokeWidth={1.6} />
                  <span>Message Boutique on WhatsApp</span>
                </a>
              )}
              <Link
                to="/contact"
                onClick={onClose}
                className="btn btn-outline"
                style={{ width: '100%' }}
              >
                Submit a Private Enquiry
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
