import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Ruler, X } from 'lucide-react';
import { type GarmentSize, STANDARD_GARMENT_SIZES } from '../types/commerce';
import { getDisplaySizeLabel } from '../lib/commerce';
import { EASE_SILK, SPRING_SNAPPY, SQUASH_STRETCH_TAP } from '../motion/principles';

interface SizeGuideDrawerProps {
  open: boolean;
  onClose: () => void;
  selectedSize?: GarmentSize;
  availableSizes?: GarmentSize[];
  disabledSizes?: string[];
  onSelectSize?: (size: GarmentSize) => void;
  collection?: string;
}

type MeasureUnit = 'in' | 'cm';

const MEASUREMENT_TABLE: Array<{
  size: string;
  ukUs: string;
  bustIn: string;
  bustCm: string;
  waistIn: string;
  waistCm: string;
  hipIn: string;
  hipCm: string;
}> = [
  { size: 'XS', ukUs: 'UK 4–6 / US 0–2', bustIn: '31–32', bustCm: '79–81', waistIn: '24–25', waistCm: '61–64', hipIn: '34–35', hipCm: '86–89' },
  { size: 'S', ukUs: 'UK 6–8 / US 2–4', bustIn: '33–34', bustCm: '84–86', waistIn: '26–28', waistCm: '66–71', hipIn: '36–37', hipCm: '91–94' },
  { size: 'M', ukUs: 'UK 10–12 / US 6–8', bustIn: '35–37', bustCm: '89–94', waistIn: '29–31', waistCm: '74–79', hipIn: '38–40', hipCm: '97–102' },
  { size: 'L', ukUs: 'UK 14 / US 10', bustIn: '38–40', bustCm: '97–102', waistIn: '32–34', waistCm: '81–86', hipIn: '41–43', hipCm: '104–109' },
  { size: 'XL', ukUs: 'UK 16 / US 12', bustIn: '41–42', bustCm: '104–107', waistIn: '35–36', waistCm: '89–91', hipIn: '44–45', hipCm: '112–114' },
  { size: 'XXL', ukUs: 'UK 18 / US 14', bustIn: '43–44', bustCm: '109–112', waistIn: '37–39', waistCm: '94–99', hipIn: '46–48', hipCm: '117–122' },
  { size: '3XL', ukUs: 'UK 20 / US 16', bustIn: '45–47', bustCm: '114–119', waistIn: '40–42', waistCm: '102–107', hipIn: '49–51', hipCm: '124–130' },
  { size: '4XL', ukUs: 'UK 22 / US 18', bustIn: '48–50', bustCm: '122–127', waistIn: '43–45', waistCm: '109–114', hipIn: '52–54', hipCm: '132–137' },
  { size: '5XL', ukUs: 'UK 24 / US 20', bustIn: '51–53', bustCm: '130–135', waistIn: '46–48', waistCm: '117–122', hipIn: '55–57', hipCm: '140–145' },
];

const HOW_TO_MEASURE = [
  {
    part: 'Bust',
    tip: 'Measure horizontally around the fullest part of the bust with relaxed shoulders.',
  },
  {
    part: 'Waist',
    tip: 'Measure around your natural narrowest waistline without pulling the tape tight.',
  },
  {
    part: 'Hip',
    tip: 'Stand with feet together and measure around the fullest line of the hips.',
  },
  {
    part: 'Garment Length',
    tip: 'Note preferred tunic, skirt, or saree blouse length along with heel height for tailored orders.',
  },
];

export function SizeGuideDrawer({
  open,
  onClose,
  selectedSize,
  availableSizes,
  disabledSizes = [],
  onSelectSize,
  collection,
}: SizeGuideDrawerProps) {
  const [unit, setUnit] = useState<MeasureUnit>('in');

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const normalizedSelected = selectedSize ? getDisplaySizeLabel(selectedSize) : undefined;
  const quickSizes: GarmentSize[] =
    availableSizes && availableSizes.length > 0 ? availableSizes : [...STANDARD_GARMENT_SIZES];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="size-guide-drawer-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
          className="drawer-backdrop"
        >
          <motion.aside
            onClick={(e) => e.stopPropagation()}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.36, ease: EASE_SILK }}
            className="size-drawer"
          >
            {/* Header */}
            <div className="size-drawer__header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Ruler size={18} strokeWidth={1.5} style={{ color: 'var(--champagne)' }} />
                <div>
                  <h2 id="size-guide-drawer-title" className="heading-md" style={{ fontSize: 'var(--text-lg)' }}>
                    Size &amp; Fit Guide
                  </h2>
                  <p className="caption-meta" style={{ fontSize: '0.64rem' }}>
                    {collection ? `${collection} — XS to 5XL Reference` : 'XS to 5XL Indicative Body Measurements'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close size guide"
                style={{ width: 40, height: 40, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            {/* Body */}
            <div className="size-drawer__body">
              <p className="prose-body" style={{ fontSize: 'var(--text-xs)', lineHeight: 1.65 }}>
                Indicative body-size chart spanning <strong>XS to 5XL</strong>. Available sizes are
                configured individually per product. For sarees, choose <strong>Free Size</strong>,{' '}
                <strong>Unstitched Blouse</strong>, or a tailored <strong>Blouse XS–5XL</strong>{' '}
                option. Custom-made sizing is available via WhatsApp enquiry.
              </p>

              {/* Unit Toggle */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                <span className="field-label" style={{ fontSize: '0.68rem' }}>
                  Measurement Table
                </span>
                <div
                  role="group"
                  aria-label="Measurement unit"
                  style={{ display: 'inline-flex', border: '1px solid var(--stone)' }}
                >
                  {(['in', 'cm'] as MeasureUnit[]).map((u) => {
                    const active = unit === u;
                    return (
                      <motion.button
                        key={u}
                        type="button"
                        onClick={() => setUnit(u)}
                        aria-pressed={active}
                        whileTap={SQUASH_STRETCH_TAP}
                        transition={SPRING_SNAPPY}
                        style={{
                          minHeight: 34,
                          paddingInline: '0.8rem',
                          fontSize: '0.66rem',
                          letterSpacing: '0.12em',
                          textTransform: 'uppercase',
                          fontWeight: active ? 600 : 400,
                          backgroundColor: active ? 'var(--espresso)' : 'transparent',
                          color: active ? 'var(--ivory)' : 'var(--umber)',
                        }}
                      >
                        {u === 'in' ? 'Inches' : 'cm'}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Measurement Table */}
              <div className="size-table-wrap">
                <table className="size-table">
                  <thead>
                    <tr>
                      <th scope="col">Size</th>
                      <th scope="col">Bust ({unit})</th>
                      <th scope="col">Waist ({unit})</th>
                      <th scope="col">Hip ({unit})</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MEASUREMENT_TABLE.map((row) => {
                      const isSelected = normalizedSelected === row.size;
                      return (
                        <tr
                          key={row.size}
                          className={isSelected ? 'size-table__row--active' : undefined}
                        >
                          <th scope="row">
                            <span style={{ display: 'block', fontFamily: 'var(--font-serif)', fontSize: '1rem', fontWeight: 500, color: 'var(--espresso)' }}>
                              {row.size}
                            </span>
                            <span style={{ display: 'block', fontSize: '0.62rem', color: 'var(--umber)', fontWeight: 400 }}>
                              {row.ukUs}
                            </span>
                          </th>
                          <td>{unit === 'in' ? row.bustIn : row.bustCm}</td>
                          <td>{unit === 'in' ? row.waistIn : row.waistCm}</td>
                          <td>{unit === 'in' ? row.hipIn : row.hipCm}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Quick Select Action (scoped to current product's configured sizes) */}
              {onSelectSize && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontSize: '0.68rem' }}>
                    Choose Available Size
                  </span>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(68px, 1fr))', gap: '0.45rem' }}>
                    {quickSizes.map((size) => {
                      const display = getDisplaySizeLabel(size);
                      const active = normalizedSelected === display;
                      const isDisabled = disabledSizes.includes(size);
                      return (
                        <motion.button
                          key={size}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => {
                            if (isDisabled) return;
                            onSelectSize(size);
                            onClose();
                          }}
                          whileTap={isDisabled ? undefined : SQUASH_STRETCH_TAP}
                          style={{
                            minHeight: 40,
                            border: active ? '1.5px solid var(--espresso)' : '1px solid var(--stone)',
                            backgroundColor: active ? 'var(--espresso)' : 'transparent',
                            color: active ? 'var(--ivory)' : isDisabled ? 'var(--stone)' : 'var(--espresso)',
                            textDecoration: isDisabled ? 'line-through' : 'none',
                            opacity: isDisabled ? 0.55 : 1,
                            cursor: isDisabled ? 'not-allowed' : 'pointer',
                            fontSize: '0.68rem',
                            fontWeight: 500,
                            letterSpacing: '0.08em',
                            textTransform: 'uppercase',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.25rem',
                          }}
                        >
                          <span>{display}</span>
                          {active && <Check size={12} strokeWidth={2} />}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* How to Measure */}
              <div style={{ borderTop: '1px solid var(--cream-deep)', paddingTop: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <h3 className="field-label" style={{ fontSize: '0.7rem' }}>
                  How to Measure
                </h3>
                <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem' }}>
                  {HOW_TO_MEASURE.map((item) => (
                    <div key={item.part} style={{ borderLeft: '2px solid var(--champagne-light)', paddingLeft: '0.7rem' }}>
                      <dt style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--espresso)', marginBottom: '0.15rem' }}>
                        {item.part}
                      </dt>
                      <dd style={{ fontSize: '0.72rem', lineHeight: 1.5, color: 'var(--umber)' }}>
                        {item.tip}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Fit Note */}
              <div className="preview-notice-bar" style={{ padding: '0.85rem 1rem' }}>
                <p style={{ fontSize: '0.72rem' }}>
                  <strong>Custom sizing or between sizes?</strong> Share your bust, waist, hip, and
                  preferred length on WhatsApp for made-to-order tailoring guidance.
                </p>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
