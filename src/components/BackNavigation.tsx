import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import type { CreationItem } from '../data/catalog';
import { useCatalog } from '../context/CatalogContext';

/**
 * Resolves a sensible parent fallback route when a customer lands directly on
 * an inner page via external link, bookmark, or fresh tab with no in-app history.
 */
function resolveFallbackPath(
  pathname: string,
  search: string,
  findBySlug: (slug: string | undefined) => CreationItem | undefined,
): string {
  const params = new URLSearchParams(search);
  const sub = params.get('sub');
  const length = params.get('length');

  const dept = params.get('department');
  const division = params.get('division');

  if (pathname === '/collections') {
    if (sub === 'printed-dresses') {
      return length ? '/collections?department=clothing&division=everyday&sub=printed-dresses' : '/printed-dresses';
    }
    if (sub === 'premium-dresses') {
      return length ? '/collections?department=clothing&division=signature&sub=premium-dresses' : '/premium-dresses';
    }
    if (dept === 'jewellery' && division === 'signature') {
      return '/premium-jewellery';
    }
    if (dept === 'jewellery' && division === 'everyday') {
      return '/regular-jewellery';
    }
    if (search) return '/collections';
    return '/';
  }

  if (pathname.startsWith('/product/')) {
    const slug = pathname.slice('/product/'.length);
    const creation = findBySlug(slug);
    if (creation) {
      if (creation.subcategory === 'printed-dresses') {
        return creation.dressLength
          ? `/collections?department=clothing&division=everyday&sub=printed-dresses&length=${creation.dressLength}`
          : '/printed-dresses';
      }
      if (creation.subcategory === 'premium-dresses') {
        return creation.dressLength
          ? `/collections?department=clothing&division=signature&sub=premium-dresses&length=${creation.dressLength}`
          : '/premium-dresses';
      }
      if (creation.department === 'jewellery') {
        if (creation.division === 'signature') {
          return `/collections?department=jewellery&division=signature&sub=${creation.subcategory}`;
        }
        if (creation.division === 'everyday') {
          return `/collections?department=jewellery&division=everyday&sub=${creation.subcategory}`;
        }
        return '/jewellery';
      }
      if (creation.department === 'accessories') return '/accessories';
      if (creation.division === 'everyday') return '/everyday-edit';
      if (creation.division === 'signature') return '/signature-collection';
    }
    return '/collections';
  }

  return '/';
}

/**
 * Single reusable Back Navigation bar rendered consistently beneath the header
 * on every inner page (never on `/`). Uses real browser history when available
 * (preserving filters, sorting, and scroll position) and falls back cleanly
 * to the logical parent route on direct entry.
 */
export function BackNavigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { findBySlug } = useCatalog();

  // Never display a Back button on the homepage
  if (location.pathname === '/') {
    return null;
  }

  function handleBack() {
    const historyIdx =
      typeof window !== 'undefined' &&
      window.history.state &&
      typeof window.history.state.idx === 'number'
        ? window.history.state.idx
        : 0;

    if (historyIdx > 0) {
      navigate(-1);
      return;
    }

    const fallback = resolveFallbackPath(location.pathname, location.search, findBySlug);
    if (fallback === location.pathname + location.search) {
      navigate('/', { replace: true });
    } else {
      navigate(fallback);
    }
  }

  return (
    <div className="back-nav-bar" role="navigation" aria-label="Back navigation">
      <div className="container back-nav-bar__inner">
        <button
          type="button"
          onClick={handleBack}
          className="back-nav-btn"
          aria-label="Go back to previous page"
        >
          <ArrowLeft size={16} strokeWidth={1.6} className="back-nav-btn__icon" />
          <span>Back</span>
        </button>
      </div>
    </div>
  );
}
