import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Info, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  ACCESSORIES_SUBCATEGORIES,
  ClothingDivision,
  CREATIONS,
  DRESS_LENGTH_OPTIONS,
  DressLengthSlug,
  EVERYDAY_SUBCATEGORIES,
  JEWELLERY_SUBCATEGORIES,
  OCCASIONS,
  OccasionSlug,
  PREMIUM_JEWELLERY_SUBCATEGORIES,
  PRICE_TIER_LABELS,
  PriceTier,
  ProductDepartment,
  REGULAR_JEWELLERY_SUBCATEGORIES,
  SIGNATURE_SUBCATEGORIES,
} from '../data/catalog';
import {
  buildWhatsAppCollectionMessage,
  getAbsoluteCurrentUrl,
} from '../config/whatsapp';
import { EASE_SILK } from '../motion/principles';
import {
  CraftButton,
  EditorialLineReveal,
  PageTransition,
  StageReveal,
} from '../components/MotionPrimitives';
import { ProductCard } from '../components/ProductCard';
import { WhatsAppEnquiryButton } from '../components/WhatsAppEnquiryButton';

type SortValue = 'featured' | 'newest' | 'code' | 'name-asc';

interface CollectionsPageProps {
  presetDepartment?: ProductDepartment;
  presetDivision?: ClothingDivision;
  presetOccasionsView?: boolean;
}

const INITIAL_VISIBLE = 12;

export function CollectionsPage({
  presetDepartment,
  presetDivision,
  presetOccasionsView = false,
}: CollectionsPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  const deptParam = (searchParams.get('department') || presetDepartment || 'all') as 'all' | ProductDepartment;
  const divisionParam = (searchParams.get('division') || presetDivision || 'all') as 'all' | ClothingDivision;
  const categoryParam = searchParams.get('category') || 'all';
  const subParam = searchParams.get('sub') || 'all';
  const lengthParam = (searchParams.get('length') || 'all') as 'all' | DressLengthSlug;
  const occasionParam = (searchParams.get('occasion') || 'all') as 'all' | OccasionSlug;
  const tierParam = (searchParams.get('tier') || 'all') as 'all' | PriceTier;
  const viewParam = searchParams.get('view') || 'all';
  const queryParam = searchParams.get('q') || '';
  const sortParam = (searchParams.get('sort') || 'featured') as SortValue;
  const isDressView = subParam === 'printed-dresses' || subParam === 'premium-dresses';
  const isPrintedDressesView = isDressView;
  const isDivisionJewelleryView =
    deptParam === 'jewellery' && (divisionParam === 'signature' || divisionParam === 'everyday');
  const jewelleryTabSubcategories =
    divisionParam === 'signature'
      ? PREMIUM_JEWELLERY_SUBCATEGORIES
      : REGULAR_JEWELLERY_SUBCATEGORIES;

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
    setVisibleCount(INITIAL_VISIBLE);
  };

  const resetAll = () => {
    setSearchParams({});
    setVisibleCount(INITIAL_VISIBLE);
  };

  const activeTitle = useMemo(() => {
    if (presetOccasionsView && occasionParam === 'all') return 'Shop by Occasion';
    if (isPrintedDressesView && lengthParam !== 'all') {
      const matchedLength = DRESS_LENGTH_OPTIONS.find((opt) => opt.slug === lengthParam);
      if (matchedLength) return matchedLength.label;
    }
    if (subParam !== 'all') {
      const allSubs = [
        ...EVERYDAY_SUBCATEGORIES,
        ...SIGNATURE_SUBCATEGORIES,
        ...PREMIUM_JEWELLERY_SUBCATEGORIES,
        ...REGULAR_JEWELLERY_SUBCATEGORIES,
        ...JEWELLERY_SUBCATEGORIES,
        ...ACCESSORIES_SUBCATEGORIES,
      ];
      const matched = allSubs.find(
        (s) => s.slug === subParam && (divisionParam === 'all' || !s.division || s.division === divisionParam),
      );
      if (matched) return matched.label;
    }
    if (occasionParam !== 'all') {
      return OCCASIONS.find((o) => o.slug === occasionParam)?.label || 'Occasion Edit';
    }
    if (deptParam === 'jewellery' && divisionParam === 'signature') return 'Premium Jewellery';
    if (deptParam === 'jewellery' && divisionParam === 'everyday') return 'Jewellery';
    if (divisionParam === 'everyday') return 'The Everyday Edit';
    if (divisionParam === 'signature') return 'The Signature Collection';
    if (deptParam === 'jewellery') return 'Jewellery';
    if (deptParam === 'accessories') return 'Fashion Accessories';
    if (categoryParam !== 'all') return categoryParam.charAt(0).toUpperCase() + categoryParam.slice(1);
    return 'All Collections';
  }, [presetOccasionsView, isPrintedDressesView, lengthParam, subParam, occasionParam, divisionParam, deptParam, categoryParam]);

  useEffect(() => {
    document.title = `${activeTitle} — RUHA BOUTIQUE`;
  }, [activeTitle]);

  useEffect(() => {
    if (!mobileFilterOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileFilterOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileFilterOpen]);

  const subcategoryOptions = useMemo(() => {
    if (deptParam === 'jewellery' && divisionParam === 'signature') {
      return PREMIUM_JEWELLERY_SUBCATEGORIES;
    }
    if (deptParam === 'jewellery' && divisionParam === 'everyday') {
      return REGULAR_JEWELLERY_SUBCATEGORIES;
    }
    if (deptParam === 'jewellery') {
      return [
        ...PREMIUM_JEWELLERY_SUBCATEGORIES,
        ...REGULAR_JEWELLERY_SUBCATEGORIES,
        ...JEWELLERY_SUBCATEGORIES,
      ];
    }
    if (deptParam === 'accessories') return ACCESSORIES_SUBCATEGORIES;
    if (divisionParam === 'everyday') return EVERYDAY_SUBCATEGORIES;
    if (divisionParam === 'signature') return SIGNATURE_SUBCATEGORIES;
    return [
      ...EVERYDAY_SUBCATEGORIES,
      ...SIGNATURE_SUBCATEGORIES,
      ...PREMIUM_JEWELLERY_SUBCATEGORIES,
      ...REGULAR_JEWELLERY_SUBCATEGORIES,
      ...JEWELLERY_SUBCATEGORIES,
      ...ACCESSORIES_SUBCATEGORIES,
    ];
  }, [deptParam, divisionParam]);

  const filteredItems = useMemo(() => {
    const q = queryParam.trim().toLowerCase();
    const list = CREATIONS.filter((item) => {
      if (deptParam !== 'all' && item.department !== deptParam) return false;
      if (divisionParam !== 'all' && item.division !== divisionParam) return false;
      if (categoryParam !== 'all' && item.collection !== categoryParam) return false;
      if (subParam !== 'all' && item.subcategory !== subParam) return false;
      // Strict department isolation for dress & jewellery collections (never mix Premium & Regular)
      if (subParam === 'printed-dresses' && item.division !== 'everyday') return false;
      if (subParam === 'premium-dresses' && item.division !== 'signature') return false;
      if (PREMIUM_JEWELLERY_SUBCATEGORIES.some((s) => s.slug === subParam) && item.division !== 'signature') return false;
      if (REGULAR_JEWELLERY_SUBCATEGORIES.some((s) => s.slug === subParam) && item.division !== 'everyday') return false;
      if (isPrintedDressesView && lengthParam !== 'all' && item.dressLength !== lengthParam) return false;
      if (occasionParam !== 'all' && !item.occasions.includes(occasionParam)) return false;
      if (tierParam !== 'all' && item.priceTier !== tierParam) return false;
      if (viewParam === 'preview' && !item.badgeLabel.toLowerCase().includes('preview')) return false;
      if (viewParam === 'reference' && !item.badgeLabel.toLowerCase().includes('reference')) return false;
      if (viewParam === 'archive' && !item.badgeLabel.toLowerCase().includes('awaiting')) return false;
      if (q) {
        const match =
          item.name.toLowerCase().includes(q) ||
          item.referenceCode.toLowerCase().includes(q) ||
          item.department.toLowerCase().includes(q) ||
          item.subcategory.toLowerCase().includes(q) ||
          item.colorSummary.toLowerCase().includes(q) ||
          item.occasions.some((o) => o.includes(q));
        if (!match) return false;
      }
      return true;
    });

    if (sortParam === 'name-asc') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sortParam === 'code') return [...list].sort((a, b) => a.referenceCode.localeCompare(b.referenceCode));
    if (sortParam === 'newest') return [...list].sort((a, b) => Number(b.newEdition) - Number(a.newEdition));
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [deptParam, divisionParam, categoryParam, subParam, isPrintedDressesView, lengthParam, occasionParam, tierParam, viewParam, queryParam, sortParam]);

  const displayed = filteredItems.slice(0, visibleCount);
  const hasMore = visibleCount < filteredItems.length;
  const activeFilterCount =
    (deptParam !== 'all' && !presetDepartment ? 1 : 0) +
    (divisionParam !== 'all' && !presetDivision ? 1 : 0) +
    (categoryParam !== 'all' ? 1 : 0) +
    (subParam !== 'all' ? 1 : 0) +
    (isPrintedDressesView && lengthParam !== 'all' ? 1 : 0) +
    (occasionParam !== 'all' ? 1 : 0) +
    (tierParam !== 'all' ? 1 : 0) +
    (viewParam !== 'all' ? 1 : 0) +
    (queryParam.trim() ? 1 : 0);

  const filterSidebarContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
      {/* Department */}
      <div className="filter-group">
        <p className="filter-group__title">Department</p>
        <div className="filter-list">
          {([
            ['all', 'All Departments'],
            ['clothing', 'Women’s Fashion'],
            ['jewellery', 'Jewellery'],
            ['accessories', 'Accessories'],
          ] as const).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                if (val === 'all') next.delete('department');
                else next.set('department', val);
                next.delete('sub');
                next.delete('division');
                next.delete('category');
                setSearchParams(next);
              }}
              className={`filter-option ${deptParam === val ? 'filter-option--active' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Category / Style (moved right below Department) */}
      <div className="filter-group">
        <p className="filter-group__title">Category / Style</p>
        <div className="filter-list" style={{ maxHeight: 220, overflowY: 'auto' }}>
          <button
            type="button"
            onClick={() => {
              const next = new URLSearchParams(searchParams);
              next.delete('sub');
              next.delete('length');
              setSearchParams(next);
              setVisibleCount(INITIAL_VISIBLE);
            }}
            className={`filter-option ${subParam === 'all' ? 'filter-option--active' : ''}`}
          >
            All Styles
          </button>
          {subcategoryOptions.map((sub) => (
            <button
              key={`${sub.department}-${sub.division || 'shared'}-${sub.slug}`}
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                next.set('sub', sub.slug);
                if (sub.slug !== 'printed-dresses' && sub.slug !== 'premium-dresses') next.delete('length');
                setSearchParams(next);
                setVisibleCount(INITIAL_VISIBLE);
              }}
              className={`filter-option ${subParam === sub.slug ? 'filter-option--active' : ''}`}
            >
              {sub.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dress Length Subcategory (shown inside Printed Dresses) */}
      {isPrintedDressesView && (
        <div className="filter-group">
          <p className="filter-group__title">Dress Length</p>
          <div className="filter-list">
            <button
              type="button"
              onClick={() => updateParam('length', 'all')}
              className={`filter-option ${lengthParam === 'all' ? 'filter-option--active' : ''}`}
            >
              All Lengths
            </button>
            {DRESS_LENGTH_OPTIONS.map((opt) => (
              <button
                key={opt.slug}
                type="button"
                onClick={() => updateParam('length', opt.slug)}
                className={`filter-option ${lengthParam === opt.slug ? 'filter-option--active' : ''}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. Occasion */}
      <div className="filter-group">
        <p className="filter-group__title">Occasion</p>
        <div className="filter-list">
          <button
            type="button"
            onClick={() => updateParam('occasion', 'all')}
            className={`filter-option ${occasionParam === 'all' ? 'filter-option--active' : ''}`}
          >
            All Occasions
          </button>
          {OCCASIONS.map((occ) => (
            <button
              key={occ.slug}
              type="button"
              onClick={() => updateParam('occasion', occ.slug)}
              className={`filter-option ${occasionParam === occ.slug ? 'filter-option--active' : ''}`}
            >
              {occ.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price Tier (Honest directional tiers — no fake rupee prices!) */}
      <div className="filter-group">
        <p className="filter-group__title">Price Direction</p>
        <div className="filter-list">
          <button
            type="button"
            onClick={() => updateParam('tier', 'all')}
            className={`filter-option ${tierParam === 'all' ? 'filter-option--active' : ''}`}
          >
            All Tiers
          </button>
          {(['accessible', 'elevated', 'statement'] as PriceTier[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => updateParam('tier', t)}
              className={`filter-option ${tierParam === t ? 'filter-option--active' : ''}`}
            >
              {PRICE_TIER_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Clothing Edit / Jewellery Department (at the bottom of the sidebar) */}
      {(deptParam === 'all' || deptParam === 'clothing' || deptParam === 'jewellery') && (
        <div className="filter-group">
          <p className="filter-group__title">
            {deptParam === 'jewellery' ? 'Jewellery Range' : 'Clothing Edit'}
          </p>
          <div className="filter-list">
            {(deptParam === 'jewellery'
              ? ([
                  ['all', 'All Jewellery'],
                  ['signature', 'Premium Jewellery'],
                  ['everyday', 'Regular Jewellery'],
                ] as const)
              : ([
                  ['all', 'All Edits'],
                  ['everyday', 'The Everyday Edit'],
                  ['signature', 'The Signature Collection'],
                ] as const)
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  if (!val || val === 'all') next.delete('division');
                  else next.set('division', val);
                  if (deptParam === 'jewellery') next.delete('sub');
                  setSearchParams(next);
                  setVisibleCount(INITIAL_VISIBLE);
                }}
                className={`filter-option ${divisionParam === val ? 'filter-option--active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAll}
          className="btn btn-outline"
          style={{ width: '100%', minHeight: 38, fontSize: '0.64rem' }}
        >
          Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <PageTransition>
      {/* Header Banner */}
      <section className="surface-cream" style={{ paddingBlock: 'clamp(1.35rem, 2.8vw, 2.15rem)', borderBottom: '1px solid var(--cream-deep)' }}>
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '1rem 2rem' }}>
          <div style={{ maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <StageReveal immediate>
              <p className="eyebrow eyebrow--dark">
                {deptParam === 'jewellery' && divisionParam === 'signature'
                  ? 'Exclusive & Luxury Range'
                  : deptParam === 'jewellery' && divisionParam === 'everyday'
                    ? 'Regular Jewellery Range'
                    : deptParam === 'jewellery'
                      ? 'Jewellery Department'
                      : deptParam === 'accessories'
                        ? 'Fashion Accessories'
                        : divisionParam === 'everyday'
                          ? 'Accessible Daily Elegance'
                          : divisionParam === 'signature'
                            ? 'Handcrafted Occasion Wear'
                            : 'RUHA BOUTIQUE Catalogue'}
              </p>
            </StageReveal>
            <EditorialLineReveal immediate>
              <h1 className="heading-xl">{activeTitle}</h1>
            </EditorialLineReveal>
            <p className="prose-body" style={{ fontSize: 'var(--text-sm)' }}>
              {filteredItems.length} {filteredItems.length === 1 ? 'creation' : 'creations'} shown ·
              Save favourites or enquire directly on WhatsApp.
            </p>
          </div>
          <WhatsAppEnquiryButton
            message={buildWhatsAppCollectionMessage(activeTitle, getAbsoluteCurrentUrl())}
            label="Ask on WhatsApp"
            subjectTitle={activeTitle}
          />
        </div>
      </section>

      {/* Printed Dresses — Dedicated Length Subcategory Options */}
      {isPrintedDressesView && (
        <section
          aria-label="Choose printed dress length"
          className="surface-ivory"
          style={{ borderBottom: '1px solid var(--cream-deep)', paddingBlock: '1rem' }}
        >
          <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
              <p className="caption-meta" style={{ fontSize: '0.62rem', color: 'var(--champagne)' }}>
                {subParam === 'premium-dresses' ? 'Shop Premium Dresses by Length' : 'Shop Printed Dresses by Length'}
              </p>
              <Link
                to={subParam === 'premium-dresses' ? '/premium-dresses' : '/printed-dresses'}
                className="caption-meta"
                style={{ fontSize: '0.62rem', textDecoration: 'underline', color: 'var(--umber)' }}
              >
                All Length Cards
              </Link>
            </div>
            <div className="chip-scroll-row" role="tablist" aria-label="Printed dress lengths">
              <button
                type="button"
                role="tab"
                aria-selected={lengthParam === 'all'}
                onClick={() => updateParam('length', 'all')}
                className={`filter-chip ${lengthParam === 'all' ? 'filter-chip--active' : ''}`}
                style={{ whiteSpace: 'nowrap', minHeight: 38, paddingInline: '1rem' }}
              >
                All Lengths
              </button>
              {DRESS_LENGTH_OPTIONS.map((opt) => (
                <button
                  key={opt.slug}
                  type="button"
                  role="tab"
                  aria-selected={lengthParam === opt.slug}
                  onClick={() => updateParam('length', opt.slug)}
                  className={`filter-chip ${lengthParam === opt.slug ? 'filter-chip--active' : ''}`}
                  style={{ whiteSpace: 'nowrap', minHeight: 38, paddingInline: '1rem' }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Jewellery Department — Dedicated Subcategory Tabs */}
      {isDivisionJewelleryView && (
        <section
          aria-label="Choose jewellery category"
          className="surface-ivory"
          style={{ borderBottom: '1px solid var(--cream-deep)', paddingBlock: '1rem' }}
        >
          <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
              <p className="caption-meta" style={{ fontSize: '0.62rem', color: 'var(--champagne)' }}>
                {divisionParam === 'signature'
                  ? 'Shop Premium Jewellery by Style'
                  : 'Shop Regular Jewellery by Style'}
              </p>
              <Link
                to={divisionParam === 'signature' ? '/premium-jewellery' : '/regular-jewellery'}
                className="caption-meta"
                style={{ fontSize: '0.62rem', textDecoration: 'underline', color: 'var(--umber)' }}
              >
                All 8 Category Cards
              </Link>
            </div>
            <div className="chip-scroll-row" role="tablist" aria-label="Jewellery categories">
              <button
                type="button"
                role="tab"
                aria-selected={subParam === 'all'}
                onClick={() => updateParam('sub', 'all')}
                className={`filter-chip ${subParam === 'all' ? 'filter-chip--active' : ''}`}
                style={{ whiteSpace: 'nowrap', minHeight: 38, paddingInline: '1rem' }}
              >
                All {divisionParam === 'signature' ? 'Premium' : 'Regular'}
              </button>
              {jewelleryTabSubcategories.map((sub) => (
                <button
                  key={sub.slug}
                  type="button"
                  role="tab"
                  aria-selected={subParam === sub.slug}
                  onClick={() => updateParam('sub', sub.slug)}
                  className={`filter-chip ${subParam === sub.slug ? 'filter-chip--active' : ''}`}
                  style={{ whiteSpace: 'nowrap', minHeight: 38, paddingInline: '1rem' }}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Visual Occasions Grid when visiting /occasions */}
      {presetOccasionsView && occasionParam === 'all' && (
        <section className="section-compact surface-ivory" style={{ borderBottom: '1px solid var(--cream-deep)' }}>
          <div className="container">
            <div className="occasion-grid">
              {OCCASIONS.map((occ) => (
                <Link
                  key={occ.slug}
                  to={`/collections?occasion=${occ.slug}`}
                  className="touch-zoom-trigger occasion-tile"
                >
                  <div className="occasion-tile__img-wrap touch-zoom-frame">
                    <img src={occ.image} alt={occ.label} className="frame-cover-img touch-zoom-img" />
                    <div className="occasion-tile__scrim" aria-hidden="true" />
                    <span className="occasion-tile__label">{occ.label}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Main Category-Aware Catalogue Layout (Sidebar + Product Grid) */}
      <section className="section-compact surface-ivory">
        <div className="container">
          {/* Quick Search + Sort + Mobile Filter Trigger Toolbar */}
          <div className="catalog-toolbar">
            <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 340 }}>
              <Search size={14} strokeWidth={1.5} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--umber-light)', pointerEvents: 'none' }} />
              <input
                type="search"
                value={queryParam}
                onChange={(e) => updateParam('q', e.target.value)}
                aria-label="Search products"
                placeholder="Search suits, jhumkas, bridal, code..."
                style={{
                  width: '100%',
                  minHeight: 38,
                  padding: '0.4rem 2rem 0.4rem 2.15rem',
                  border: '1px solid var(--stone)',
                  backgroundColor: 'var(--ivory-elevated)',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--espresso)',
                }}
              />
              {queryParam && (
                <button
                  type="button"
                  onClick={() => updateParam('q', '')}
                  aria-label="Clear search"
                  style={{ position: 'absolute', right: '0.35rem', top: '50%', transform: 'translateY(-50%)', width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--umber)' }}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="filter-mobile-trigger"
              >
                <SlidersHorizontal size={14} strokeWidth={1.5} />
                <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </button>

              <span className="caption-meta" style={{ fontSize: '0.66rem' }}>
                {displayed.length} / {filteredItems.length}
              </span>

              <select
                aria-label="Sort products"
                value={sortParam}
                onChange={(e) => updateParam('sort', e.target.value)}
                style={{
                  minHeight: 38,
                  padding: '0.25rem 0.55rem',
                  border: '1px solid var(--stone)',
                  backgroundColor: 'var(--ivory-elevated)',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--espresso)',
                }}
              >
                <option value="featured">Curated</option>
                <option value="newest">New Editions</option>
                <option value="code">Code</option>
                <option value="name-asc">Name (A–Z)</option>
              </select>
            </div>
          </div>

          <div className="catalog-layout">
            {/* Desktop Filter Sidebar */}
            <aside className="catalog-sidebar" aria-label="Filter catalogue">
              {filterSidebarContent}
            </aside>

            {/* Results Column */}
            <div>
              {displayed.length === 0 ? (
                <div style={{ paddingBlock: '3.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.9rem', alignItems: 'center', border: '1px solid var(--cream-deep)', backgroundColor: 'var(--cream)' }}>
                  <p className="heading-md">No matching items found</p>
                  <p className="prose-body" style={{ fontSize: 'var(--text-xs)', maxWidth: '40ch' }}>
                    Some subcategories are awaiting photography and verified specs. Clear your
                    filters or enquire directly for availability.
                  </p>
                  <CraftButton type="button" variant="outline" onClick={resetAll}>
                    Reset All Filters
                  </CraftButton>
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${deptParam}-${divisionParam}-${subParam}-${occasionParam}-${tierParam}-${sortParam}-${queryParam}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.26, ease: EASE_SILK }}
                    className="grid-products"
                  >
                    {displayed.map((item, idx) => (
                      <ProductCard key={item.id} item={item} index={idx} animateOnMount />
                    ))}
                  </motion.div>
                </AnimatePresence>
              )}

              {hasMore && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap', marginTop: '2.25rem' }}>
                  <CraftButton type="button" variant="outline" onClick={() => setVisibleCount((prev) => prev + 12)}>
                    Show More ({filteredItems.length - visibleCount})
                  </CraftButton>
                  <CraftButton type="button" variant="primary" onClick={() => setVisibleCount(filteredItems.length)}>
                    View All {filteredItems.length}
                  </CraftButton>
                </div>
              )}

              <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.72rem', color: 'var(--umber)', borderTop: '1px solid var(--cream-deep)', paddingTop: '1rem' }}>
                <Info size={14} style={{ flexShrink: 0, color: 'var(--champagne)' }} />
                <span>
                  Prices, materials (no unverified gold/silver/diamond claims), exact embroidery,
                  and availability are confirmed personally upon enquiry.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Slide-Over Filter Drawer */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Filter products"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileFilterOpen(false)}
            className="drawer-backdrop"
          >
            <motion.aside
              onClick={(e) => e.stopPropagation()}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.32, ease: EASE_SILK }}
              className="size-drawer"
            >
              <div className="size-drawer__header">
                <h2 className="heading-md" style={{ fontSize: 'var(--text-lg)' }}>
                  Filter Catalogue
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  style={{ width: 38, height: 38, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <X size={20} />
                </button>
              </div>
              <div className="size-drawer__body">{filterSidebarContent}</div>
              <div style={{ padding: '0.9rem 1.5rem', borderTop: '1px solid var(--cream-deep)' }}>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                >
                  View {filteredItems.length} Results
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
