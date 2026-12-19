import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Ruler, X } from 'lucide-react';
import { GarmentSize } from '../data/catalog';
import { EASE_SILK, SPRING_SNAPPY, SQUASH_STRETCH_TAP } from '../motion/principles';

interface SizeGuideDrawerProps {
  open: boolean;
  onClose: () => void;
  selectedSize?: GarmentSize;
  onSelectSize?: (size: GarmentSize) => void;
  collection?: string;
}

type MeasureUnit = 'in' | 'cm';

const MEASUREMENT_TABLE: Array<{
  size: GarmentSize;
  ukUs: string;
  bustIn: string;
  bustCm: string;
  waistIn: string;
  waistCm: string;
  hipIn: string;
  hipCm: string;
}> = [
  {
    size: 'Small',
    ukUs: 'UK 6–8 / US 2–4',
    bustIn: '32–34',
    bustCm: '81–86',
    waistIn: '26–28',
    waistCm: '66–71',
    hipIn: '35–37',
    hipCm: '89–94',
  },
  {
    size: 'Medium',
    ukUs: 'UK 10–12 / US 6–8',
    bustIn: '35–37',
    bustCm: '89–94',
    waistIn: '29–31',
    waistCm: '74–79',
    hipIn: '38–40',
    hipCm: '97–102',
  },
  {
    size: 'Large',
    ukUs: 'UK 14–16 / US 10–12',
    bustIn: '38–41',
    bustCm: '97–104',
    waistIn: '32–35',
    waistCm: '81–89',
    hipIn: '41–44',
    hipCm: '104–112',
  },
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
    tip: 'Note preferred tunic, skirt, or saree blouse length along with heel height in your enquiry.',
  },
];

export function SizeGuideDrawer({
  open,
  onClose,
  selectedSize,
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
                    {collection ? `${collection} — Indicative Reference` : 'Indicative Body Measurements'}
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
                These measurements serve as an indicative body-size guide for Small, Medium, and
                Large directions. Final garment ease differs by silhouette and is confirmed
                personally during your enquiry before any order is accepted.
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
                      const isSelected = selectedSize === row.size;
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

              {/* Quick Select Action */}
              {onSelectSize && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <span className="field-label" style={{ fontSize: '0.68rem' }}>
                    Choose Preferred Size
                  </span>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.5rem' }}>
                    {(['Small', 'Medium', 'Large'] as GarmentSize[]).map((size) => {
                      const active = selectedSize === size;
                      return (
                        <motion.button
                          key={size}
                          type="button"
                          onClick={() => {
                            onSelectSize(size);
                            onClose();
                          }}
                          whileTap={SQUASH_STRETCH_TAP}
                          style={{
                            minHeight: 42,
                            border: active ? '1.5px solid var(--espresso)' : '1px solid var(--stone)',
                            backgroundColor: active ? 'var(--espresso)' : 'transparent',
                            color: active ? 'var(--ivory)' : 'var(--espresso)',
                            fontSize: '0.68rem',
                            fontWeight: 500,
                            letterSpacing: '0.12em',
                            textTransform: 'uppercase',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.35rem',
                          }}
                        >
                          <span>{size}</span>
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
                  <strong>Between sizes?</strong> For structured occasion suits and fitted bridal
                  bodices, share your bust, waist, and preferred length in the enquiry form or on
                  WhatsApp for personal guidance.
                </p>
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
