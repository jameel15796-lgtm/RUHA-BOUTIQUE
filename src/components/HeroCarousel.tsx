import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

export interface HeroSlide {
  id: string;
  eyebrow: string;
  headline: string;
  headlineItalic: string;
  description: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  ctaLabel: string;
  ctaTo: string;
  secondaryLabel?: string;
  secondaryTo?: string;
}

const SLIDE_INTERVAL_MS = 4000;

export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const prefersReducedMotion = useReducedMotion();
  const count = slides.length;

  // Build infinite loop track: [lastClone, ...slides, firstClone]
  const trackSlides = useMemo(() => {
    if (count <= 1) return slides;
    return [slides[count - 1], ...slides, slides[0]];
  }, [slides, count]);

  const [trackIndex, setTrackIndex] = useState(count > 1 ? 1 : 0);
  const [animateTrack, setAnimateTrack] = useState(true);
  const [paused, setPaused] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const isAnimatingRef = useRef(false);

  // Active real slide index (0 .. count - 1) for dots & text sync
  const activeSlideIndex = count > 1 ? (trackIndex - 1 + count) % count : 0;

  // Preload all hero images immediately so slides never flicker or wait to decode
  useEffect(() => {
    slides.forEach((slide) => {
      const img = new Image();
      img.src = slide.image;
    });
  }, [slides]);

  // Pause cleanly when the browser tab is hidden so transitions don't drift/snap
  useEffect(() => {
    const onVisibility = () => setPageHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Re-enable smooth track transitions after a silent clone-to-real reset
  useEffect(() => {
    if (!animateTrack) {
      const raf1 = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setAnimateTrack(true);
          isAnimatingRef.current = false;
        });
      });
      return () => window.cancelAnimationFrame(raf1);
    }
  }, [animateTrack]);

  // Safety unlock if a browser ever drops transitionend (e.g. throttled tab)
  useEffect(() => {
    if (prefersReducedMotion || !animateTrack || count <= 1) return;
    const safety = window.setTimeout(() => {
      if (trackIndex === count + 1) {
        setAnimateTrack(false);
        setTrackIndex(1);
      } else if (trackIndex === 0) {
        setAnimateTrack(false);
        setTrackIndex(count);
      } else {
        isAnimatingRef.current = false;
      }
    }, 1050);
    return () => window.clearTimeout(safety);
  }, [trackIndex, animateTrack, prefersReducedMotion, count]);

  // Auto-advance every exact 4 seconds in a single consistent left-to-right direction
  useEffect(() => {
    if (prefersReducedMotion || paused || pageHidden || count <= 1) return;
    const timer = window.setTimeout(() => {
      if (isAnimatingRef.current) return;
      isAnimatingRef.current = true;
      setAnimateTrack(true);
      setTrackIndex((prev) => prev + 1);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [trackIndex, prefersReducedMotion, paused, pageHidden, count]);

  function handleTransitionEnd(e: React.TransitionEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget || e.propertyName !== 'transform') return;
    if (count <= 1) {
      isAnimatingRef.current = false;
      return;
    }
    if (trackIndex === count + 1) {
      setAnimateTrack(false);
      setTrackIndex(1);
    } else if (trackIndex === 0) {
      setAnimateTrack(false);
      setTrackIndex(count);
    } else {
      isAnimatingRef.current = false;
    }
  }

  function step(delta: -1 | 1) {
    if (count <= 1) return;
    if (prefersReducedMotion) {
      setTrackIndex((prev) => {
        const nextReal = (prev - 1 + delta + count) % count;
        return nextReal + 1;
      });
      return;
    }
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;
    setAnimateTrack(true);
    setTrackIndex((prev) => prev + delta);
  }

  function goToRealSlide(realIdx: number) {
    if (count <= 1 || realIdx === activeSlideIndex) return;
    if (!prefersReducedMotion) {
      isAnimatingRef.current = true;
      setAnimateTrack(true);
    }
    setTrackIndex(realIdx + 1);
  }

  return (
    <section
      className="hero-banner-wrap"
      aria-roledescription="carousel"
      aria-label="RUHA BOUTIQUE featured campaigns"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="container">
        <div className="hero-carousel hero-carousel--slider">
          <div
            className={`hero-carousel__track ${!animateTrack ? 'hero-carousel__track--instant' : ''}`}
            onTransitionEnd={handleTransitionEnd}
            style={{
              transform: `translate3d(-${trackIndex * 100}%, 0, 0)`,
              transition:
                prefersReducedMotion || !animateTrack
                  ? 'none'
                  : 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {trackSlides.map((slide, idx) => {
              const isClone = count > 1 && (idx === 0 || idx === trackSlides.length - 1);
              const isActive = idx === trackIndex;
              const isPrimaryHeading = !isClone && idx === 1;
              return (
                <div
                  key={`${slide.id}-${idx}`}
                  aria-hidden={!isActive || isClone}
                  className={`hero-carousel__slide-panel ${isActive ? 'hero-carousel__slide-panel--active' : ''}`}
                >
                  <img
                    src={slide.image}
                    alt={isClone ? '' : slide.imageAlt}
                    loading="eager"
                    decoding="sync"
                    className="hero-carousel__img hero-carousel__slide-img"
                    style={{ objectPosition: slide.imagePosition || '75% 22%' }}
                  />
                  <div className="hero-carousel__scrim" aria-hidden="true" />

                  <div className="hero-carousel__content">
                    <p
                      className="eyebrow hero-carousel__copy-line"
                      style={{ color: 'var(--champagne-light)', marginBottom: '0.6rem', transitionDelay: isActive ? '0.16s' : '0s' }}
                    >
                      {slide.eyebrow}
                    </p>

                    {isPrimaryHeading ? (
                      <h1
                        className="hero-carousel__title hero-carousel__copy-line"
                        style={{ transitionDelay: isActive ? '0.24s' : '0s' }}
                      >
                        {slide.headline} <em>{slide.headlineItalic}</em>
                      </h1>
                    ) : (
                      <h2
                        className="hero-carousel__title hero-carousel__copy-line"
                        style={{ transitionDelay: isActive ? '0.24s' : '0s' }}
                      >
                        {slide.headline} <em>{slide.headlineItalic}</em>
                      </h2>
                    )}

                    <p
                      className="hero-carousel__desc hero-carousel__copy-line"
                      style={{ transitionDelay: isActive ? '0.32s' : '0s' }}
                    >
                      {slide.description}
                    </p>

                    <div
                      className="hero-carousel__actions hero-carousel__copy-line"
                      style={{ transitionDelay: isActive ? '0.4s' : '0s' }}
                    >
                      <Link
                        to={slide.ctaTo}
                        tabIndex={isActive && !isClone ? undefined : -1}
                        className="btn btn-ivory"
                      >
                        <span>{slide.ctaLabel}</span>
                        <ArrowRight size={15} strokeWidth={1.5} />
                      </Link>
                      {slide.secondaryLabel && slide.secondaryTo && (
                        <Link
                          to={slide.secondaryTo}
                          tabIndex={isActive && !isClone ? undefined : -1}
                          className="btn-text btn-text--light"
                        >
                          <span>{slide.secondaryLabel}</span>
                          <ArrowRight size={14} strokeWidth={1.5} />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {count > 1 && (
            <>
              <button
                type="button"
                className="hero-carousel__arrow hero-carousel__arrow--prev"
                aria-label="Previous campaign slide"
                onClick={() => step(-1)}
              >
                <ChevronLeft size={20} strokeWidth={1.6} />
              </button>
              <button
                type="button"
                className="hero-carousel__arrow hero-carousel__arrow--next"
                aria-label="Next campaign slide"
                onClick={() => step(1)}
              >
                <ChevronRight size={20} strokeWidth={1.6} />
              </button>

              <div className="hero-carousel__dots" role="tablist" aria-label="Campaign slides">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeSlideIndex}
                    aria-label={`Go to slide ${idx + 1}: ${slide.headline}`}
                    onClick={() => goToRealSlide(idx)}
                    className={`hero-carousel__dot ${idx === activeSlideIndex ? 'hero-carousel__dot--active' : ''}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
