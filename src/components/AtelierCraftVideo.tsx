import { useEffect, useRef, useState } from 'react';

interface AtelierCraftVideoProps {
  src: string;
  poster: string;
  alt: string;
}

/**
 * Lazy-loaded, muted, looping macro craftsmanship video for the Atelier
 * Inspiration Gallery. Falls back cleanly to the poster image if video
 * playback fails, is blocked, or the visitor prefers reduced motion.
 */
export function AtelierCraftVideo({ src, poster, alt }: AtelierCraftVideoProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || reducedMotion || videoFailed) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          setShouldLoad(true);
        }
      },
      { rootMargin: '200px 0px', threshold: 0.1 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, videoFailed]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoad || reducedMotion || videoFailed) return;

    if (isVisible) {
      const attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(() => {
          // Autoplay blocked on strict device policies — keep poster fallback visible cleanly
          setVideoReady(false);
        });
      }
    } else {
      video.pause();
    }
  }, [isVisible, shouldLoad, reducedMotion, videoFailed]);

  return (
    <div
      ref={wrapperRef}
      className="frame-16-9"
      style={{ borderRadius: '12px', overflow: 'hidden', position: 'relative', backgroundColor: 'var(--espresso)' }}
    >
      {/* Always-rendered poster / fallback image for zero layout shift and instant paint */}
      <img
        src={poster}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="frame-cover-img"
        style={{
          objectPosition: '50% 35%',
          opacity: videoReady && !videoFailed && !reducedMotion ? 0 : 1,
          transition: 'opacity 0.6s ease',
        }}
      />

      {shouldLoad && !reducedMotion && !videoFailed && (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          disablePictureInPicture
          controls={false}
          aria-label={alt}
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          onError={() => {
            setVideoFailed(true);
            setVideoReady(false);
          }}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 45%',
            opacity: videoReady ? 1 : 0,
            transition: 'opacity 0.6s ease',
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
}
