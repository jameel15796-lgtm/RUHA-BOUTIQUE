import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EASE_SILK, SPRING_SNAPPY, SQUASH_STRETCH_TAP } from '../motion/principles';

export interface ProductGalleryImage {
  src: string;
  alt: string;
  caption: string;
  isDetail?: boolean;
}

interface ProductImageGalleryProps {
  images: ProductGalleryImage[];
  productName: string;
  badgeLabel?: string;
}

const SWIPE_THRESHOLD_PX = 42;

const slideVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? '10%' : '-10%',
    opacity: 0,
  }),
  center: {
    x: '0%',
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? '-10%' : '10%',
    opacity: 0,
  }),
};

export function ProductImageGallery({
  images,
  productName,
  badgeLabel,
}: ProductImageGalleryProps) {
  const safeImages = images.length > 0 ? images : [];
  const total = safeImages.length;
  const hasMultiple = total > 1;

  const [[activeIdx, direction], setSlideState] = useState<[number, number]>([0, 0]);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [landscapeMap, setLandscapeMap] = useState<Record<string, boolean>>({});

  // Touch gesture tracking (allows native vertical page scroll via `touch-action: pan-y`)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const pointerStartXRef = useRef<number | null>(null);
  const galleryRef = useRef<HTMLDivElement | null>(null);

  // Reset cleanly when switching to a different product
  useEffect(() => {
    setSlideState([0, 0]);
    setHasInteracted(false);
  }, [productName]);

  const goToIndex = useCallback(
    (nextIndex: number, dir?: number) => {
      if (total <= 1) return;
      const wrapped = ((nextIndex % total) + total) % total;
      setSlideState(([prev]) => {
        if (wrapped === prev) return [prev, 0];
        const computedDir = dir !== undefined ? dir : wrapped > prev ? 1 : -1;
        return [wrapped, computedDir];
      });
      setHasInteracted(true);
    },
    [total],
  );

  const goNext = useCallback(() => goToIndex(activeIdx + 1, 1), [activeIdx, goToIndex]);
  const goPrev = useCallback(() => goToIndex(activeIdx - 1, -1), [activeIdx, goToIndex]);

  // Keyboard ArrowLeft / ArrowRight navigation (ignored while typing in form inputs)
  useEffect(() => {
    if (!hasMultiple) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowRight') {
        goNext();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasMultiple, goNext, goPrev]);

  function handleTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    if (!hasMultiple || e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLDivElement>) {
    if (!hasMultiple || !touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    // Only switch slides on a clear horizontal gesture so normal vertical scrolling never interferes
    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) goNext();
      else goPrev();
    }
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!hasMultiple || e.pointerType === 'touch') return;
    if ((e.target as HTMLElement)?.closest('button')) return;
    pointerStartXRef.current = e.clientX;
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!hasMultiple || pointerStartXRef.current === null || e.pointerType === 'touch') return;
    const dx = e.clientX - pointerStartXRef.current;
    pointerStartXRef.current = null;
    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX) {
      if (dx < 0) goNext();
      else goPrev();
    }
  }

  function handleImageLoad(src: string, e: React.SyntheticEvent<HTMLImageElement>) {
    const img = e.currentTarget;
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      const isLandscape = img.naturalWidth > img.naturalHeight * 1.08;
      setLandscapeMap((prev) => (prev[src] === isLandscape ? prev : { ...prev, [src]: isLandscape }));
    }
  }

  if (total === 0) return null;

  const activeImage = safeImages[activeIdx] || safeImages[0];
  const isLandscape = Boolean(landscapeMap[activeImage.src]);
  const nextPreloadSrc = hasMultiple ? safeImages[(activeIdx + 1) % total]?.src : null;

  return (
    <div
      ref={galleryRef}
      className="gallery-root"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${productName} image gallery`}
      tabIndex={0}
    >
      {/* Main Interactive Frame */}
      <div
        className="gallery-stage"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        style={{ touchAction: 'pan-y' }}
      >
        <div className="gallery-zoom-layer">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.img
              key={`${activeImage.src}-${activeIdx}`}
              src={activeImage.src}
              alt={activeImage.alt}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.34, ease: EASE_SILK }}
              onLoad={(e) => handleImageLoad(activeImage.src, e)}
              loading="eager"
              decoding="async"
              draggable={false}
              className={`gallery-main-img ${isLandscape ? 'gallery-main-img--contain' : ''} ${
                activeImage.isDetail && !isLandscape ? 'gallery-main-img--center' : ''
              }`}
            />
          </AnimatePresence>
        </div>

        {/* Preload next slide subtly for instant transition */}
        {nextPreloadSrc && nextPreloadSrc !== activeImage.src && (
          <img
            src={nextPreloadSrc}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
          />
        )}

        {/* Top-left preview/reference badge */}
        {badgeLabel && (
          <span
            className="preview-tag"
            style={{ position: 'absolute', top: '0.85rem', left: '0.85rem', zIndex: 3 }}
          >
            {badgeLabel}
          </span>
        )}

        {/* Top-right image counter */}
        <span
          className="gallery-counter"
          aria-live="polite"
          aria-atomic="true"
        >
          {activeIdx + 1} / {total}
        </span>

        {/* Previous / Next Minimal Arrow Controls */}
        {hasMultiple && (
          <>
            <motion.button
              type="button"
              className="gallery-arrow gallery-arrow--prev"
              onClick={goPrev}
              aria-label="Previous product image"
              whileTap={SQUASH_STRETCH_TAP}
              transition={SPRING_SNAPPY}
            >
              <ChevronLeft size={18} strokeWidth={1.5} />
            </motion.button>

            <motion.button
              type="button"
              className="gallery-arrow gallery-arrow--next"
              onClick={goNext}
              aria-label="Next product image"
              whileTap={SQUASH_STRETCH_TAP}
              transition={SPRING_SNAPPY}
            >
              <ChevronRight size={18} strokeWidth={1.5} />
            </motion.button>
          </>
        )}

        {/* Minimal Dot Indicators + Subtle Swipe Cue */}
        {hasMultiple && (
          <div className="gallery-dots" role="tablist" aria-label="Select product image">
            {safeImages.map((img, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={`${img.src}-${idx}-dot`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`Go to image ${idx + 1} of ${total}`}
                  className={`gallery-dot ${isSelected ? 'gallery-dot--active' : ''}`}
                  onClick={() => goToIndex(idx)}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Caption & Swipe Hint Row */}
      <div className="gallery-meta">
        <p className="caption-meta" style={{ fontSize: '0.68rem', flex: 1 }}>
          {activeImage.caption}
        </p>
        {hasMultiple && !hasInteracted && (
          <span className="gallery-swipe-hint">Swipe or use arrows</span>
        )}
      </div>

      {/* Clickable Thumbnail Strip */}
      {hasMultiple && (
        <div className="gallery-thumbs" aria-label="Product image thumbnails">
          {safeImages.map((img, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={`${img.src}-${idx}-thumb`}
                type="button"
                onClick={() => goToIndex(idx)}
                aria-label={`View image ${idx + 1}: ${img.caption}`}
                aria-pressed={isSelected}
                className={`gallery-thumb touch-zoom-trigger ${isSelected ? 'gallery-thumb--active' : ''}`}
              >
                <img
                  src={img.src}
                  alt=""
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable={false}
                  className={`frame-cover-img touch-zoom-img ${img.isDetail ? 'frame-cover-img--center' : ''}`}
                  style={{ pointerEvents: 'none' }}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
