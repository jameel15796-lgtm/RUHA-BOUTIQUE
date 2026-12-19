import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Mail, Menu, X } from 'lucide-react';
import { SITE_INFO } from '../data/catalog';
import { useSiteConfig } from '../context/SiteConfigContext';
import {
  ARC_MENU_ITEM_VARIANTS,
  EASE_SILK,
  SPRING_SNAPPY,
  SQUASH_STRETCH_TAP,
} from '../motion/principles';
import { ConfirmationBloom, ScrollProgressThread } from './MotionPrimitives';

const NAV_LEFT = [
  { label: 'Collections', to: '/collections' },
  { label: 'Our Story', to: '/our-story' },
  { label: 'Craftsmanship', to: '/craftsmanship' },
];

const NAV_RIGHT = [
  { label: 'Journal', to: '/journal' },
  { label: 'Contact', to: '/contact' },
];

const ALL_NAV = [...NAV_LEFT, ...NAV_RIGHT];

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const siteConfig = useSiteConfig();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Newsletter state connected to real /api/newsletter backend
  const [nlEmail, setNlEmail] = useState('');
  const [nlStatus, setNlStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [nlMessage, setNlMessage] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  async function handleNewsletterSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nlEmail.trim()) {
      setNlStatus('error');
      setNlMessage('Please enter your email address.');
      return;
    }
    setNlStatus('submitting');
    setNlMessage('');
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: nlEmail.trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        setNlStatus('error');
        setNlMessage(data.error || 'Unable to save your email right now.');
        return;
      }
      setNlStatus('success');
      setNlMessage(data.message || 'Thank you. Your address has been recorded.');
      if (data.status === 'subscribed') setNlEmail('');
    } catch {
      setNlStatus('error');
      setNlMessage(
        'The enquiry server is currently unreachable. Please start the local API server or try again shortly.',
      );
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="announcement-bar" role="region" aria-label="Boutique announcement">
        {SITE_INFO.announcement}
      </div>

      <header className={`site-header ${scrolled ? 'site-header--scrolled' : ''}`}>
        <div className="container site-header__inner">
          {/* Left Desktop Navigation */}
          <nav className="nav-group" aria-label="Primary navigation">
            {NAV_LEFT.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="nav-link__underline"
                        transition={SPRING_SNAPPY}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Mobile Menu Toggle */}
          <motion.button
            type="button"
            className="mobile-menu-trigger"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-drawer"
            whileTap={SQUASH_STRETCH_TAP}
          >
            <Menu size={22} strokeWidth={1.5} />
          </motion.button>

          {/* Centered Brand Logo */}
          <motion.div whileHover={{ scale: 1.018 }} whileTap={SQUASH_STRETCH_TAP} transition={SPRING_SNAPPY}>
            <Link to="/" className="brand-mark" aria-label="RUHA BOUTIQUE Home">
              <span className="brand-mark__word">RUHA</span>
              <span className="brand-mark__sub">Boutique</span>
            </Link>
          </motion.div>

          {/* Right Desktop Navigation */}
          <nav className="nav-group nav-group--right" aria-label="Secondary navigation">
            {NAV_RIGHT.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="nav-link__underline"
                        transition={SPRING_SNAPPY}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
            <Link
              to="/contact"
              className="btn btn-outline"
              style={{ minHeight: '38px', padding: '0.5rem 1.15rem', fontSize: '0.68rem' }}
            >
              Enquire
            </Link>
          </nav>

          {/* Mobile Right Shortcut */}
          <Link to="/contact" className="mobile-enquire-shortcut" aria-label="Enquire">
            Enquire
          </Link>
        </div>

        <ScrollProgressThread />
      </header>

      {/* Mobile Full-Screen Arc Drawer (Principle 4: Pose to Pose, Principle 7: Moving in Arcs) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE_SILK }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 150,
              backgroundColor: 'var(--espresso-deep)',
              color: 'var(--ivory)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '1.5rem var(--gutter) 2.5rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Link
                to="/"
                className="brand-mark"
                style={{ alignItems: 'flex-start' }}
                onClick={() => setMenuOpen(false)}
              >
                <span className="brand-mark__word" style={{ color: 'var(--ivory)' }}>
                  RUHA
                </span>
                <span className="brand-mark__sub" style={{ color: 'var(--champagne-light)' }}>
                  Boutique
                </span>
              </Link>
              <motion.button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMenuOpen(false)}
                whileTap={SQUASH_STRETCH_TAP}
                style={{
                  width: 44,
                  height: 44,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--ivory)',
                }}
              >
                <X size={24} strokeWidth={1.4} />
              </motion.button>
            </div>

            <nav aria-label="Mobile menu links" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <motion.div
                custom={0}
                variants={ARC_MENU_ITEM_VARIANTS}
                initial="closed"
                animate="open"
              >
                <Link
                  to="/"
                  onClick={() => setMenuOpen(false)}
                  className="heading-lg"
                  style={{ display: 'block', paddingBlock: '0.65rem', borderBottom: '1px solid rgba(250,246,240,0.1)' }}
                >
                  Home
                </Link>
              </motion.div>
              {ALL_NAV.map((item, idx) => (
                <motion.div
                  key={item.to}
                  custom={idx + 1}
                  variants={ARC_MENU_ITEM_VARIANTS}
                  initial="closed"
                  animate="open"
                >
                  <Link
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    className="heading-lg"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingBlock: '0.65rem',
                      borderBottom: '1px solid rgba(250,246,240,0.1)',
                    }}
                  >
                    <span>{item.label}</span>
                    <ArrowRight size={18} strokeWidth={1.25} style={{ color: 'var(--champagne-light)' }} />
                  </Link>
                </motion.div>
              ))}
            </nav>

            <motion.div
              custom={7}
              variants={ARC_MENU_ITEM_VARIANTS}
              initial="closed"
              animate="open"
              style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
            >
              <p className="caption-meta" style={{ color: 'var(--champagne-light)' }}>
                Collections
              </p>
              <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
                {['suits', 'lehengas', 'sarees'].map((slug) => (
                  <Link
                    key={slug}
                    to={`/collections?category=${slug}`}
                    onClick={() => setMenuOpen(false)}
                    style={{
                      fontSize: 'var(--text-sm)',
                      color: 'rgba(250,246,240,0.78)',
                      textTransform: 'capitalize',
                      minHeight: 40,
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    {slug}
                  </Link>
                ))}
              </div>
              <p style={{ fontSize: 'var(--text-xs)', color: 'rgba(250,246,240,0.55)', marginTop: '0.5rem' }}>
                Handcrafted Indian occasion wear connected with Lucknow and Chandigarh.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main id="main-content" style={{ flex: 1 }}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            {/* Brand column */}
            <div>
              <Link to="/" className="brand-mark" style={{ alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                <span className="brand-mark__word" style={{ color: 'var(--ivory)' }}>
                  RUHA
                </span>
                <span className="brand-mark__sub" style={{ color: 'var(--champagne-light)' }}>
                  Boutique
                </span>
              </Link>
              <p
                style={{
                  maxWidth: '34ch',
                  fontSize: 'var(--text-sm)',
                  lineHeight: 1.72,
                  color: 'rgba(250,246,240,0.7)',
                  fontWeight: 300,
                }}
              >
                A revived family house dedicated to handcrafted Indian occasion wear and hand
                embroidery traditions rooted in Lucknow and Chandigarh.
              </p>
              <p
                style={{
                  marginTop: '1.25rem',
                  fontSize: '0.7rem',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--champagne-light)',
                }}
              >
                Serving UK · US · Canada · Australia · India
              </p>
            </div>

            {/* Collections */}
            <div>
              <h2
                style={{
                  fontSize: 'var(--text-xs)',
                  fontWeight: 500,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'var(--champagne-light)',
                  marginBottom: '1rem',
                }}
              >
                Collections
              </h2>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                <li>
                  <Link to="/collections" className="footer-link">
                    All Previews
                  </Link>
                </li>
                <li>
                  <Link to="/collections?category=suits" className="footer-link">
                    Suits
                  </Link>
                </li>
                <li>
                  <Link to="/collections?category=lehengas" className="footer-link">
                    Lehengas
                  </Link>
                </li>
                <li>
                  <Link to="/collections?category=sarees" className="footer-link">
                    Sarees
                  </Link>
                </li>
              </ul>
            </div>

            {/* House */}
            <div>
              <h2
                style={{
                  fontSize: 'var(--text-xs)',
                  fontWeight: 500,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'var(--champagne-light)',
                  marginBottom: '1rem',
                }}
              >
                The House
              </h2>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                <li>
                  <Link to="/our-story" className="footer-link">
                    Our Story
                  </Link>
                </li>
                <li>
                  <Link to="/craftsmanship" className="footer-link">
                    Craftsmanship
                  </Link>
                </li>
                <li>
                  <Link to="/journal" className="footer-link">
                    Journal
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="footer-link">
                    Contact &amp; Enquiries
                  </Link>
                </li>
              </ul>
            </div>

            {/* Functional Newsletter (Connected to /api/newsletter) */}
            <div>
              <h2
                style={{
                  fontSize: 'var(--text-xs)',
                  fontWeight: 500,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'var(--champagne-light)',
                  marginBottom: '1rem',
                }}
              >
                Private Correspondence
              </h2>
              <p
                style={{
                  fontSize: 'var(--text-sm)',
                  lineHeight: 1.65,
                  color: 'rgba(250,246,240,0.7)',
                  marginBottom: '1rem',
                  fontWeight: 300,
                }}
              >
                Leave your email to be notified when authenticated seasonal photography and journal
                notes are released.
              </p>
              <form onSubmit={handleNewsletterSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <label htmlFor="footer-newsletter-email" className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>
                  Email address for collection updates
                </label>
                <div style={{ display: 'flex', borderBottom: '1px solid rgba(250,246,240,0.34)' }}>
                  <input
                    id="footer-newsletter-email"
                    type="email"
                    value={nlEmail}
                    onChange={(e) => {
                      setNlEmail(e.target.value);
                      if (nlStatus !== 'idle') setNlStatus('idle');
                    }}
                    placeholder="Your email address"
                    autoComplete="email"
                    style={{
                      flex: 1,
                      minWidth: 0,
                      background: 'transparent',
                      border: 'none',
                      padding: '0.7rem 0.25rem',
                      fontSize: 'var(--text-sm)',
                      color: 'var(--ivory)',
                      outline: 'none',
                    }}
                  />
                  <motion.button
                    type="submit"
                    disabled={nlStatus === 'submitting'}
                    whileTap={SQUASH_STRETCH_TAP}
                    aria-label="Subscribe to RUHA BOUTIQUE updates"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.5rem 0.25rem 0.5rem 0.75rem',
                      fontSize: '0.68rem',
                      letterSpacing: '0.16em',
                      textTransform: 'uppercase',
                      color: 'var(--champagne-light)',
                      minHeight: 44,
                    }}
                  >
                    {nlStatus === 'submitting' ? 'Saving' : 'Join'}
                    <ArrowRight size={14} strokeWidth={1.5} />
                  </motion.button>
                </div>

                {nlStatus === 'success' && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem', color: 'var(--champagne-light)', fontSize: 'var(--text-xs)', lineHeight: 1.5 }}>
                    <ConfirmationBloom>
                      <Check size={14} strokeWidth={2} />
                    </ConfirmationBloom>
                    <span>{nlMessage}</span>
                  </div>
                )}
                {nlStatus === 'error' && (
                  <p role="alert" style={{ color: '#E8A4A8', fontSize: 'var(--text-xs)', lineHeight: 1.5 }}>
                    {nlMessage}
                  </p>
                )}
                <div className="field-hint" style={{ fontSize: '0.68rem' }}>
                  International enquiries: UK · US · Canada · Australia · India
                </div>
              </form>

              {(siteConfig.email || siteConfig.whatsapp) && (
                <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: 'var(--text-xs)' }}>
                  {siteConfig.email && (
                    <a href={`mailto:${siteConfig.email}`} className="footer-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                      <Mail size={13} strokeWidth={1.5} />
                      <span>{siteConfig.email}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <hr className="hairline hairline--light" style={{ marginBlock: '2rem 1.25rem' }} />

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              fontSize: 'var(--text-xs)',
              color: 'rgba(250,246,240,0.58)',
            }}
          >
            <p>© {new Date().getFullYear()} RUHA BOUTIQUE. All rights reserved.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem' }}>
              <Link to="/privacy-policy" className="footer-link" style={{ paddingBlock: 0 }}>
                Privacy Policy
              </Link>
              <Link to="/terms" className="footer-link" style={{ paddingBlock: 0 }}>
                Terms &amp; Conditions
              </Link>
              <Link to="/shipping-and-returns" className="footer-link" style={{ paddingBlock: 0 }}>
                Shipping &amp; Returns
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
