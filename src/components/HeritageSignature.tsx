interface HeritageSignatureProps {
  variant?: 'header' | 'footer' | 'editorial';
  className?: string;
}

/**
 * Shared RUHA BOUTIQUE heritage signature.
 * Renders "A LEGACY SINCE 1986" with supporting tagline "CRAFTED THROUGH GENERATIONS"
 * using existing ivory, deep brown, and muted champagne-gold design tokens.
 */
export function HeritageSignature({
  variant = 'header',
  className = '',
}: HeritageSignatureProps) {
  if (variant === 'header') {
    return (
      <span className={`heritage-sig heritage-sig--header ${className}`.trim()}>
        <span className="heritage-sig__rule" aria-hidden="true" />
        <span className="heritage-sig__stack">
          <span className="heritage-sig__title">A Legacy Since 1986</span>
          <span className="heritage-sig__sub">Crafted Through Generations</span>
        </span>
      </span>
    );
  }

  if (variant === 'footer') {
    return (
      <div className={`heritage-sig heritage-sig--footer ${className}`.trim()}>
        <div className="heritage-sig__line-row" aria-hidden="true">
          <span className="heritage-sig__hline" />
          <span className="heritage-sig__diamond" />
          <span className="heritage-sig__hline" />
        </div>
        <span className="heritage-sig__title heritage-sig__title--light">
          A Legacy Since 1986
        </span>
        <span className="heritage-sig__sub heritage-sig__sub--light">
          Crafted Through Generations
        </span>
      </div>
    );
  }

  return (
    <div className={`heritage-sig heritage-sig--editorial ${className}`.trim()}>
      <span className="heritage-sig__hline heritage-sig__hline--short" aria-hidden="true" />
      <span className="heritage-sig__title">A Legacy Since 1986</span>
      <span className="heritage-sig__diamond heritage-sig__diamond--dark" aria-hidden="true" />
      <span className="heritage-sig__sub">Crafted Through Generations</span>
    </div>
  );
}
