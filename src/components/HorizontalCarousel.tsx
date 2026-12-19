import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HorizontalCarouselProps {
  children: React.ReactNode;
  ariaLabel: string;
  className?: string;
  trackClassName?: string;
}

const DRAG_THRESHOLD_PX = 6;

export function HorizontalCarousel({
  children,
  ariaLabel,
  className = '',
  trackClassName = '',
}: HorizontalCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    pointerId: number;
    startX: number;
    startScrollLeft: number;
  }>({
    active: false,
    moved: false,
    pointerId: -1,
    startX: 0,
    startScrollLeft: 0,
  });
  const suppressClickRef = useRef(false);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    const raf = window.requestAnimationFrame(updateScrollState);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
      window.cancelAnimationFrame(raf);
    };
  }, [updateScrollState, children]);

  function scrollByDirection(dir: -1 | 1) {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(240, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: dir * distance, behavior: 'smooth' });
  }

  // Desktop mouse click-and-drag scrolling (touch devices use native momentum swipe)
  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const el = trackRef.current;
    if (!el || el.scrollWidth <= el.clientWidth + 4) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
    };
    suppressClickRef.current = false;
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragStateRef.current;
    const el = trackRef.current;
    if (!drag.active || !el || e.pointerId !== drag.pointerId) return;

    const deltaX = e.clientX - drag.startX;
    if (!drag.moved && Math.abs(deltaX) > DRAG_THRESHOLD_PX) {
      drag.moved = true;
      suppressClickRef.current = true;
      setIsDragging(true);
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore browsers that reject capture on synthetic pointers
      }
    }

    if (drag.moved) {
      el.scrollLeft = drag.startScrollLeft - deltaX;
    }
  }

  function endDrag(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragStateRef.current;
    const el = trackRef.current;
    if (!drag.active) return;
    drag.active = false;
    if (drag.moved && el) {
      try {
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
      setIsDragging(false);
      // Clear click suppression right after the browser dispatches any trailing click event
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }
  }

  function handleClickCapture(e: React.MouseEvent<HTMLDivElement>) {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    }
  }

  const isScrollable = canPrev || canNext;

  return (
    <div
      className={`h-carousel ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
    >
      {canPrev && (
        <button
          type="button"
          className="h-carousel__btn h-carousel__btn--prev"
          aria-label={`Scroll ${ariaLabel} left`}
          onClick={() => scrollByDirection(-1)}
        >
          <ChevronLeft size={18} strokeWidth={1.6} />
        </button>
      )}

      <div
        ref={trackRef}
        className={`h-carousel__track ${isScrollable ? 'h-carousel__track--scrollable' : ''} ${isDragging ? 'h-carousel__track--dragging' : ''} ${trackClassName}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={handleClickCapture}
        onDragStart={(e) => e.preventDefault()}
      >
        {children}
      </div>

      {canNext && (
        <button
          type="button"
          className="h-carousel__btn h-carousel__btn--next"
          aria-label={`Scroll ${ariaLabel} right`}
          onClick={() => scrollByDirection(1)}
        >
          <ChevronRight size={18} strokeWidth={1.6} />
        </button>
      )}
    </div>
  );
}
