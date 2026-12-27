import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigationType } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Heart,
  Mail,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import {
  ACCESSORIES_SUBCATEGORIES,
  EVERYDAY_SUBCATEGORIES,
  JEWELLERY_SUBCATEGORIES,
  OCCASIONS,
  SIGNATURE_SUBCATEGORIES,
  SITE_INFO,
} from '../data/catalog';
import { useSiteConfig } from '../context/SiteConfigContext';
import { useWishlist } from '../context/WishlistContext';
import { useEnquiryBag } from '../context/EnquiryBagContext';
import {
  buildWhatsAppCollectionMessage,
  buildWhatsAppUrl,
  getAbsoluteCurrentUrl,
  resolveWhatsAppNumber,
} from '../config/whatsapp';
import { EASE_SILK, SPRING_SNAPPY, SQUASH_STRETCH_TAP } from '../motion/principles';
import { ConfirmationBloom, ScrollProgressThread } from './MotionPrimitives';
import { SearchOverlay } from './SearchOverlay';
import { WishlistDrawer } from './WishlistDrawer';
import { HeritageSignature } from './HeritageSignature';
import { EnquiryBagDrawer } from './EnquiryBagDrawer';
import { AccountModal } from './AccountModal';
import { BackNavigation } from './BackNavigation';

type MegaKey = 'women' | 'jewellery' | 'accessories' | 'occasions' | null;

interface MegaConfig {
  columns: Array<{ title: string; links: Array<{ label: string; to: string }> }>;
  cards: Array<{ title: string; subtitle: string; image: string; to: string }>;
}

const MEGA_MENUS: Record<Exclude<MegaKey, null>, MegaConfig> = {
  women: {
    columns: [
      {
        title: 'Two Departments',
        links: [
          { label: 'Regular Categories', to: '/everyday-edit' },
          { label: 'Premium Categories', to: '/signature-collection' },
          { label: 'All Women’s Fashion', to: '/collections?department=clothing' },
          { label: 'New Preview Editions', to: '/collections?department=clothing&view=preview' },
        ],
      },
      {
        title: 'Regular Categories',
        links: EVERYDAY_SUBCATEGORIES.map((s) => ({
          label: s.label,
          to:
            s.slug === 'printed-dresses'
              ? '/printed-dresses'
              : `/collections?department=clothing&division=everyday&sub=${s.slug}`,
        })),
      },
      {
        title: 'Premium Categories',
        links: SIGNATURE_SUBCATEGORIES.map((s) => ({
          label: s.label,
          to:
            s.slug === 'premium-dresses'
              ? '/premium-dresses'
              : `/collections?department=clothing&division=signature&sub=${s.slug}`,
        })),
      },
    ],
    cards: [
      {
        title: 'Regular Categories',
        subtitle: 'Easy-wearing elegance',
        image: '/images/product-suit-01.jpg',
        to: '/everyday-edit',
      },
      {
        title: 'Premium Categories',
        subtitle: 'Heirloom embroidery',
        image: '/images/ref-lehenga-ivory-couture.jpg',
        to: '/signature-collection',
      },
    ],
  },
  jewellery: {
    columns: [
      {
        title: 'Jewellery Categories',
        links: JEWELLERY_SUBCATEGORIES.slice(0, 6).map((s) => ({
          label: s.label,
          to: `/collections?department=jewellery&sub=${s.slug}`,
        })),
      },
      {
        title: 'By Style & Occasion',
        links: [
          ...JEWELLERY_SUBCATEGORIES.slice(6).map((s) => ({
            label: s.label,
            to: `/collections?department=jewellery&sub=${s.slug}`,
          })),
          { label: 'All Jewellery', to: '/jewellery' },
        ],
      },
      {
        title: 'Price Tiers',
        links: [
          { label: 'Accessible Edit', to: '/collections?department=jewellery&tier=accessible' },
          { label: 'Elevated Craft', to: '/collections?department=jewellery&tier=elevated' },
          { label: 'Statement / Bridal', to: '/collections?department=jewellery&tier=statement' },
        ],
      },
    ],
    cards: [
      {
        title: 'Regular Jewellery',
        subtitle: 'Everyday styling accents',
        image: 'https://images.pexels.com/photos/21787515/pexels-photo-21787515.jpeg?auto=compress&cs=tinysrgb&w=720',
        to: '/regular-jewellery',
      },
      {
        title: 'Premium Jewellery',
        subtitle: 'Bridal & statement pieces',
        image: 'https://images.pexels.com/photos/12708653/pexels-photo-12708653.jpeg?auto=compress&cs=tinysrgb&w=720',
        to: '/premium-jewellery',
      },
    ],
  },
  accessories: {
    columns: [
      {
        title: 'Shop Accessories',
        links: [
          { label: 'All Accessories', to: '/accessories' },
          ...ACCESSORIES_SUBCATEGORIES.map((s) => ({
            label: s.label,
            to: `/collections?department=accessories&sub=${s.slug}`,
          })),
        ],
      },
      {
        title: 'Pair With',
        links: [
          { label: 'Luxury Sarees', to: '/collections?department=clothing&division=signature&sub=luxury-sarees' },
          { label: 'Designer Lehengas', to: '/collections?department=clothing&division=signature&sub=designer-lehengas' },
          { label: 'Everyday Suits', to: '/collections?department=clothing&division=everyday' },
        ],
      },
    ],
    cards: [
      {
        title: 'Clutches & Potlis',
        subtitle: 'Evening accents',
        image: '/images/placeholder-accessories.svg',
        to: '/collections?department=accessories&sub=clutches',
      },
      {
        title: 'Embroidered Dupattas',
        subtitle: 'Scalloped border craft',
        image: '/images/product-suit-01-detail.jpg',
        to: '/collections?department=accessories&sub=dupattas',
      },
    ],
  },
  occasions: {
    columns: [
      {
        title: 'Daily & Festive',
        links: OCCASIONS.slice(0, 4).map((o) => ({
          label: o.label,
          to: `/collections?occasion=${o.slug}`,
        })),
      },
      {
        title: 'Wedding Celebrations',
        links: OCCASIONS.slice(4).map((o) => ({
          label: o.label,
          to: `/collections?occasion=${o.slug}`,
        })),
      },
    ],
    cards: [
      {
        title: 'Bridal & Reception',
        subtitle: 'Signature dressing',
        image: '/images/collection-lehengas.jpg',
        to: '/collections?occasion=bridal',
      },
      {
        title: 'Wedding Guest',
        subtitle: 'Sarees & fine accents',
        image: '/images/ref-saree-arch.jpg',
        to: '/collections?occasion=wedding-guest',
      },
    ],
  },
};

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const siteConfig = useSiteConfig();
  const { savedIds, setDrawerOpen: setWishlistOpen } = useWishlist();
  const { count: bagCount, setDrawerOpen: setBagOpen } = useEnquiryBag();
  const scrollPositionsRef = useRef<Map<string, number>>(new Map());
  const prevLocationKeyRef = useRef<string>(location.key);

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>('women');
  const [activeMega, setActiveMega] = useState<MegaKey>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  // Newsletter state
  const [nlEmail, setNlEmail] = useState('');
  const [nlStatus, setNlStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [nlMessage, setNlMessage] = useState('');

  const waNumber = resolveWhatsAppNumber(siteConfig.whatsapp);
  const headerWaUrl = buildWhatsAppUrl(
    waNumber,
    buildWhatsAppCollectionMessage('RUHA BOUTIQUE', getAbsoluteCurrentUrl()),
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Track scroll position per history entry key so Back/Forward restores scroll position
  useEffect(() => {
    const saveScroll = () => {
      scrollPositionsRef.current.set(location.key, window.scrollY);
    };
    window.addEventListener('scroll', saveScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', saveScroll);
    };
  }, [location.key]);

  useEffect(() => {
    setMenuOpen(false);
    setActiveMega(null);

    if (prevLocationKeyRef.current !== location.key) {
      prevLocationKeyRef.current = location.key;
      if (navigationType === 'POP') {
        const savedY = scrollPositionsRef.current.get(location.key);
        if (typeof savedY === 'number') {
          window.requestAnimationFrame(() => {
            window.scrollTo({ top: savedY, behavior: 'auto' });
            window.setTimeout(() => {
              window.scrollTo({ top: savedY, behavior: 'auto' });
            }, 120);
          });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.key, location.pathname, location.search, navigationType]);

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
      setNlMessage('The enquiry server is currently unreachable. Please try again shortly.');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Slim Tier 1 Utility Bar (Women's Fashion · Jewellery · Accessories · Occasions ONLY) */}
      <div className="utility-bar" role="region" aria-label="Departments and assistance">
        <div className="container utility-bar__inner">
          <div className="utility-depts">
            <Link to="/collections?department=clothing" className="utility-link">Women&rsquo;s Fashion</Link>
            <span aria-hidden="true" style={{ opacity: 0.35 }}>·</span>
            <Link to="/jewellery" className="utility-link">Jewellery</Link>
            <span aria-hidden="true" style={{ opacity: 0.35 }}>·</span>
            <Link to="/accessories" className="utility-link">Accessories</Link>
            <span className="utility-hide-xs" aria-hidden="true" style={{ opacity: 0.35 }}>·</span>
            <Link to="/occasions" className="utility-link utility-hide-xs">Occasions</Link>
          </div>
          <div className="utility-concierge">
            <span>{SITE_INFO.announcement}</span>
            {headerWaUrl && (
              <a
                href={headerWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--champagne-light)', whiteSpace: 'nowrap' }}
              >
                <MessageCircle size={12} strokeWidth={1.6} />
                <span>WhatsApp +{waNumber}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main 3-Tier Luxury Commerce Header (Tier 2: Brand + Search + Icons | Tier 3: Category Strip) */}
      <header
        className={`site-header site-header--luxury ${scrolled ? 'site-header--scrolled' : ''}`}
        onMouseLeave={() => setActiveMega(null)}
      >
        {/* Tier 2: Logo, Prominent Search Bar, Account / Wishlist / Enquiry Bag / WhatsApp */}
        <div className="container header-main-row">
          {/* Mobile menu trigger */}
          <motion.button
            type="button"
            className="mobile-menu-trigger"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            whileTap={SQUASH_STRETCH_TAP}
          >
            <Menu size={22} strokeWidth={1.5} />
          </motion.button>

          {/* Brand Wordmark + Subtle Shared Heritage Signature (logo itself unchanged) */}
          <div className="header-brand-group">
            <Link to="/" className="brand-mark header-brand" aria-label="RUHA BOUTIQUE Home">
              <span className="brand-mark__word">RUHA</span>
              <span className="brand-mark__sub">Boutique</span>
            </Link>
            <HeritageSignature variant="header" />
          </div>

          {/* Centered Desktop Search Bar */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="header-search-bar"
            aria-label="Search suits, lehengas, sarees, jewellery and more"
          >
            <Search size={16} strokeWidth={1.5} style={{ color: 'var(--umber)', flexShrink: 0 }} />
            <span className="header-search-bar__placeholder">
              Search suits, lehengas, sarees, jhumkas &amp; occasions&hellip;
            </span>
          </button>

          {/* Right Action Icons: Search (mobile), Account, Wishlist, Enquiry Bag, WhatsApp */}
          <div className="header-actions">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="header-icon-btn header-search-mobile-btn"
            >
              <Search size={18} strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              aria-label="Account and client concierge"
              className="header-icon-btn header-account-btn"
            >
              <User size={18} strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label={`Saved pieces (${savedIds.length})`}
              className="header-icon-btn"
              style={{ position: 'relative' }}
            >
              <Heart size={18} strokeWidth={1.5} />
              {savedIds.length > 0 && (
                <span className="wishlist-badge">{savedIds.length}</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={`Enquiry bag (${bagCount})`}
              className="header-icon-btn"
              style={{ position: 'relative' }}
            >
              <ShoppingBag size={18} strokeWidth={1.5} />
              {bagCount > 0 && (
                <span className="wishlist-badge wishlist-badge--espresso">{bagCount}</span>
              )}
            </button>

            {headerWaUrl && (
              <a
                href={headerWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with RUHA BOUTIQUE on WhatsApp"
                className="header-wa-circle"
              >
                <MessageCircle size={16} strokeWidth={1.8} />
              </a>
            )}
          </div>
        </div>

        {/* Tier 3: Horizontal Category Sub-Nav Strip with Mega-Menus */}
        <div className="header-subnav-bar">
          <nav className="container header-subnav" aria-label="Category navigation">
            <Link to="/collections?view=preview" className="nav-link header-subnav__link header-subnav__link--accent">
              New
            </Link>
            <Link to="/everyday-edit" className="nav-link header-subnav__link">
              Regular
            </Link>
            <Link to="/signature-collection" className="nav-link header-subnav__link">
              Premium
            </Link>

            {([
              { key: 'women' as const, label: 'Women’s Fashion', to: '/collections?department=clothing' },
              { key: 'jewellery' as const, label: 'Jewellery', to: '/jewellery' },
              { key: 'accessories' as const, label: 'Accessories', to: '/accessories' },
              { key: 'occasions' as const, label: 'Occasions', to: '/occasions' },
            ]).map((item) => (
              <div
                key={item.key}
                className="mega-nav-item"
                onMouseEnter={() => setActiveMega(item.key)}
                onFocus={() => setActiveMega(item.key)}
              >
                <Link
                  to={item.to}
                  className={`nav-link header-subnav__link mega-trigger ${activeMega === item.key ? 'nav-link--active' : ''}`}
                  aria-expanded={activeMega === item.key}
                >
                  <span>{item.label}</span>
                  <ChevronDown size={11} strokeWidth={1.5} style={{ opacity: 0.65 }} />
                </Link>
              </div>
            ))}

            <NavLink to="/collections?department=clothing&category=suits" className="nav-link header-subnav__link">
              Suits
            </NavLink>
            <NavLink to="/collections?department=clothing&category=lehengas" className="nav-link header-subnav__link">
              Lehengas
            </NavLink>
            <NavLink to="/collections?department=clothing&category=sarees" className="nav-link header-subnav__link">
              Sarees
            </NavLink>
            <NavLink to="/our-story" className={({ isActive }) => `nav-link header-subnav__link ${isActive ? 'nav-link--active' : ''}`}>
              Our Story
            </NavLink>
            <NavLink to="/craftsmanship" className={({ isActive }) => `nav-link header-subnav__link ${isActive ? 'nav-link--active' : ''}`}>
              Craft
            </NavLink>
          </nav>
        </div>

        {/* Desktop Mega-Menu Dropdown Panel */}
        <AnimatePresence>
          {activeMega && (
            <motion.div
              key={activeMega}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: EASE_SILK }}
              className="mega-dropdown"
              role="region"
              aria-label={`${activeMega} menu`}
            >
              <div className="container mega-dropdown__inner">
                <div className="mega-dropdown__cols">
                  {MEGA_MENUS[activeMega].columns.map((col) => (
                    <div key={col.title} style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      <p className="mega-col-title">{col.title}</p>
                      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        {col.links.map((link) => (
                          <li key={link.label}>
                            <Link
                              to={link.to}
                              onClick={() => setActiveMega(null)}
                              className="mega-link"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="mega-dropdown__cards">
                  {MEGA_MENUS[activeMega].cards.map((card) => (
                    <Link
                      key={card.title}
                      to={card.to}
                      onClick={() => setActiveMega(null)}
                      className="touch-zoom-trigger mega-card"
                    >
                      <div className="frame-3-4 touch-zoom-frame">
                        <img
                          src={card.image}
                          alt={card.title}
                          className="frame-cover-img touch-zoom-img"
                        />
                      </div>
                      <span className="mega-card__title">{card.title}</span>
                      <span className="mega-card__sub">{card.subtitle}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <BackNavigation />
        <ScrollProgressThread />
      </header>

      {/* Mobile Full-Screen Accordion Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile site navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="mobile-drawer"
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid rgba(250,246,240,0.14)' }}>
              <Link to="/" className="brand-mark" style={{ alignItems: 'flex-start' }} onClick={() => setMenuOpen(false)}>
                <span className="brand-mark__word" style={{ color: 'var(--ivory)' }}>RUHA</span>
                <span className="brand-mark__sub" style={{ color: 'var(--champagne-light)' }}>Boutique</span>
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMenuOpen(false)}
                style={{ width: 42, height: 42, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ivory)' }}
              >
                <X size={24} strokeWidth={1.4} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', paddingBlock: '0.75rem' }}>
              {[
                { key: 'women', title: 'Women’s Fashion', links: MEGA_MENUS.women.columns.flatMap((c) => c.links) },
                { key: 'jewellery', title: 'Jewellery', links: MEGA_MENUS.jewellery.columns[0].links.concat(MEGA_MENUS.jewellery.columns[1].links) },
                { key: 'accessories', title: 'Accessories', links: MEGA_MENUS.accessories.columns[0].links },
                { key: 'occasions', title: 'Shop by Occasion', links: OCCASIONS.map((o) => ({ label: o.label, to: `/collections?occasion=${o.slug}` })) },
              ].map((group) => {
                const isOpen = openMobileGroup === group.key;
                return (
                  <div key={group.key} style={{ borderBottom: '1px solid rgba(250,246,240,0.12)' }}>
                    <button
                      type="button"
                      onClick={() => setOpenMobileGroup(isOpen ? null : group.key)}
                      aria-expanded={isOpen}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingBlock: '0.95rem',
                        color: 'var(--ivory)',
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.4rem',
                      }}
                    >
                      <span>{group.title}</span>
                      <ChevronDown
                        size={18}
                        style={{
                          color: 'var(--champagne-light)',
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 220ms ease',
                        }}
                      />
                    </button>
                    {isOpen && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', paddingBottom: '0.9rem', paddingLeft: '0.5rem' }}>
                        {group.links.map((link) => (
                          <Link
                            key={link.label + link.to}
                            to={link.to}
                            onClick={() => setMenuOpen(false)}
                            style={{ paddingBlock: '0.35rem', fontSize: 'var(--text-sm)', color: 'rgba(250,246,240,0.78)' }}
                          >
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', paddingTop: '1rem' }}>
                {[
                  { label: 'Our Story (40 Years of Legacy)', to: '/our-story' },
                  { label: 'Craftsmanship', to: '/craftsmanship' },
                  { label: 'Journal', to: '/journal' },
                  { label: 'Contact & Enquiries', to: '/contact' },
                ].map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    style={{ paddingBlock: '0.55rem', fontSize: 'var(--text-sm)', color: 'var(--champagne-light)', letterSpacing: '0.08em' }}
                  >
                    {link.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setAccountOpen(true);
                  }}
                  style={{
                    textAlign: 'left',
                    paddingBlock: '0.55rem',
                    fontSize: 'var(--text-sm)',
                    color: 'rgba(250,246,240,0.82)',
                    letterSpacing: '0.08em',
                  }}
                >
                  Account &amp; Client Concierge
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', paddingTop: '1rem', borderTop: '1px solid rgba(250,246,240,0.14)' }}>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setSearchOpen(true);
                }}
                className="btn btn-outline-light"
                style={{ minHeight: 42, fontSize: '0.64rem', paddingInline: '0.75rem' }}
              >
                <Search size={14} /> Search
              </button>
              <Link
                to="/contact"
                onClick={() => setMenuOpen(false)}
                className="btn btn-ivory"
                style={{ minHeight: 42, fontSize: '0.64rem', paddingInline: '0.75rem' }}
              >
                Enquire
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main id="main-content" style={{ flex: 1 }}>
        {children}
      </main>

      {/* Multi-Column International Luxury Footer */}
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid-multi">
            <div>
              <Link to="/" className="brand-mark" style={{ alignItems: 'flex-start', marginBottom: '0.65rem' }}>
                <span className="brand-mark__word" style={{ color: 'var(--ivory)' }}>RUHA</span>
                <span className="brand-mark__sub" style={{ color: 'var(--champagne-light)' }}>Boutique</span>
              </Link>
              <HeritageSignature variant="footer" />
              <p style={{ maxWidth: '30ch', fontSize: 'var(--text-xs)', lineHeight: 1.7, color: 'rgba(250,246,240,0.72)' }}>
                An established Indian hand-embroidery fashion house offering women’s fashion,
                jewellery, and accessories — rooted in a 40-year family legacy across Lucknow and
                Chandigarh.
              </p>
              <p style={{ marginTop: '0.9rem', fontSize: '0.66rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--champagne-light)' }}>
                India · UK · USA · Canada · Australia
              </p>
            </div>

            <div>
              <h2 className="footer-heading">Departments</h2>
              <ul className="footer-list">
                <li><Link to="/everyday-edit" className="footer-link">Regular Categories</Link></li>
                <li><Link to="/signature-collection" className="footer-link">Premium Categories</Link></li>
                <li><Link to="/regular-jewellery" className="footer-link">Jewellery</Link></li>
                <li><Link to="/premium-jewellery" className="footer-link">Premium Jewellery</Link></li>
                <li><Link to="/accessories" className="footer-link">Accessories</Link></li>
                <li><Link to="/collections" className="footer-link">All Catalogue</Link></li>
              </ul>
            </div>

            <div>
              <h2 className="footer-heading">Occasions</h2>
              <ul className="footer-list">
                <li><Link to="/collections?occasion=everyday" className="footer-link">Everyday &amp; Office</Link></li>
                <li><Link to="/collections?occasion=festive" className="footer-link">Festive</Link></li>
                <li><Link to="/collections?occasion=wedding-guest" className="footer-link">Wedding Guest</Link></li>
                <li><Link to="/collections?occasion=sangeet" className="footer-link">Sangeet &amp; Mehendi</Link></li>
                <li><Link to="/collections?occasion=bridal" className="footer-link">Bridal &amp; Reception</Link></li>
              </ul>
            </div>

            <div>
              <h2 className="footer-heading">The House &amp; Care</h2>
              <ul className="footer-list">
                <li><Link to="/our-story" className="footer-link">Our Story</Link></li>
                <li><Link to="/craftsmanship" className="footer-link">Craftsmanship</Link></li>
                <li><Link to="/journal" className="footer-link">Journal</Link></li>
                <li><Link to="/contact" className="footer-link">Contact &amp; Enquiries</Link></li>
                <li><Link to="/shipping-and-returns" className="footer-link">Shipping &amp; Returns</Link></li>
              </ul>
            </div>

            <div>
              <h2 className="footer-heading">Private Correspondence</h2>
              <p style={{ fontSize: 'var(--text-xs)', lineHeight: 1.6, color: 'rgba(250,246,240,0.7)', marginBottom: '0.75rem' }}>
                Receive notes when authentic seasonal photography and new jewellery releases arrive.
              </p>
              <form onSubmit={handleNewsletterSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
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
                    aria-label="Email address for updates"
                    style={{
                      flex: 1,
                      minWidth: 0,
                      background: 'transparent',
                      border: 'none',
                      padding: '0.6rem 0.25rem',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--ivory)',
                      outline: 'none',
                    }}
                  />
                  <motion.button
                    type="submit"
                    disabled={nlStatus === 'submitting'}
                    whileTap={SQUASH_STRETCH_TAP}
                    transition={SPRING_SNAPPY}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      paddingInline: '0.4rem',
                      fontSize: '0.66rem',
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: 'var(--champagne-light)',
                      minHeight: 40,
                    }}
                  >
                    {nlStatus === 'submitting' ? 'Saving' : 'Join'}
                    <ArrowRight size={13} />
                  </motion.button>
                </div>

                {nlStatus === 'success' && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem', color: 'var(--champagne-light)', fontSize: '0.72rem' }}>
                    <ConfirmationBloom><Check size={13} strokeWidth={2} /></ConfirmationBloom>
                    <span>{nlMessage}</span>
                  </div>
                )}
                {nlStatus === 'error' && (
                  <p role="alert" style={{ color: '#E8A4A8', fontSize: '0.72rem' }}>{nlMessage}</p>
                )}
              </form>

              {(headerWaUrl || siteConfig.email) && (
                <div style={{ marginTop: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.72rem' }}>
                  {headerWaUrl && (
                    <a href={headerWaUrl} target="_blank" rel="noopener noreferrer" className="footer-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                      <MessageCircle size={13} /> WhatsApp +{waNumber}
                    </a>
                  )}
                  {siteConfig.email && (
                    <a href={`mailto:${siteConfig.email}`} className="footer-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Mail size={13} /> {siteConfig.email}
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <hr className="hairline hairline--light" style={{ marginBlock: '2rem 1.25rem' }} />

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', fontSize: '0.72rem', color: 'rgba(250,246,240,0.58)' }}>
            <p>© {new Date().getFullYear()} RUHA BOUTIQUE. All rights reserved.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem' }}>
              <Link to="/privacy-policy" className="footer-link" style={{ paddingBlock: 0 }}>Privacy Policy</Link>
              <Link to="/terms" className="footer-link" style={{ paddingBlock: 0 }}>Terms &amp; Conditions</Link>
              <Link to="/shipping-and-returns" className="footer-link" style={{ paddingBlock: 0 }}>Shipping &amp; Returns</Link>
            </div>
          </div>
        </div>
      </footer>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <WishlistDrawer />
      <EnquiryBagDrawer />
      <AccountModal open={accountOpen} onClose={() => setAccountOpen(false)} />
    </div>
  );
}
