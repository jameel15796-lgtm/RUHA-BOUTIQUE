import React from 'react';
import { motion, useScroll, useSpring, HTMLMotionProps } from 'framer-motion';
import {
  ANTICIPATION_HOVER,
  EASE_SILK,
  FEEDBACK_BLOOM_VARIANTS,
  PAGE_POSE_VARIANTS,
  SPRING_FOLLOW_THROUGH,
  SPRING_SNAPPY,
  SQUASH_STRETCH_TAP,
  STAGE_REVEAL_VIEWPORT,
} from '../motion/principles';

/**
 * 8. Secondary Action + 6. Slow In, Slow Out
 * Subtle champagne-to-wine silk thread tracking reading progress beneath the header.
 */
export function ScrollProgressThread() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      className="scroll-thread"
      style={{ scaleX: smoothProgress }}
      aria-hidden="true"
    />
  );
}

/**
 * 4. Pose to Pose + 6. Slow In, Slow Out
 * Clean editorial transition between pages.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={PAGE_POSE_VARIANTS}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}

/**
 * 3. Staging the Focus + 5. Follow-through + 7. Moving in Arcs
 * Brings editorial content cleanly into view with subtle curved settle.
 */
interface StageRevealProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  delay?: number;
  arc?: boolean;
  distance?: number;
  immediate?: boolean;
}

export function StageReveal({
  children,
  delay = 0,
  arc = false,
  distance = 26,
  immediate = false,
  className = '',
  ...rest
}: StageRevealProps) {
  const target = {
    opacity: 1,
    y: 0,
    x: 0,
    rotate: 0,
  };

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        y: distance,
        x: arc ? -16 : 0,
        rotate: arc ? -0.6 : 0,
      }}
      {...(immediate
        ? { animate: target }
        : { whileInView: target, viewport: STAGE_REVEAL_VIEWPORT })}
      transition={{
        duration: 0.72,
        delay,
        ease: EASE_SILK,
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * 3. Staging the Focus + 5. Follow-through + 6. Slow In, Slow Out
 * Editorial headline mask reveal — lines rise gracefully from a tailored baseline.
 */
export function EditorialLineReveal({
  children,
  delay = 0,
  immediate = false,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  immediate?: boolean;
  className?: string;
}) {
  const target = { y: '0%', opacity: 1 };

  return (
    <div style={{ overflow: 'hidden', paddingBottom: '0.08em' }}>
      <motion.div
        className={className}
        initial={{ y: '100%', opacity: 0 }}
        {...(immediate
          ? { animate: target }
          : { whileInView: target, viewport: STAGE_REVEAL_VIEWPORT })}
        transition={{ duration: 0.78, delay, ease: EASE_SILK }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * 1. Squash and Stretch + 2. Anticipation + 8. Secondary Action + 9. Snappy Timing
 * Signature tactile luxury CTA button with subtle anticipation lift, press deformation,
 * and secondary shimmer sweep.
 */
interface CraftButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ivory' | 'outline' | 'outline-light';
  children: React.ReactNode;
}

export function CraftButton({
  variant = 'primary',
  className = '',
  children,
  disabled,
  ...rest
}: CraftButtonProps) {
  return (
    <motion.button
      className={`btn btn-${variant} ${className}`}
      whileHover={disabled ? undefined : ANTICIPATION_HOVER}
      whileTap={disabled ? undefined : SQUASH_STRETCH_TAP}
      transition={SPRING_SNAPPY}
      disabled={disabled}
      {...(rest as HTMLMotionProps<'button'>)}
    >
      <span className="btn-sweep" aria-hidden="true" />
      <span
        style={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.65rem',
        }}
      >
        {children}
      </span>
    </motion.button>
  );
}

/**
 * 1. Squash and Stretch + 2. Anticipation + 8. Secondary Action
 * Editorial link styled as a button (keeps native anchor semantics).
 */
export function CraftLinkWrapper({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.span
      className={className}
      style={{ display: 'inline-flex' }}
      whileHover={ANTICIPATION_HOVER}
      whileTap={SQUASH_STRETCH_TAP}
      transition={SPRING_SNAPPY}
    >
      {children}
    </motion.span>
  );
}

/**
 * 5. Follow-through + 6. Slow In, Slow Out
 * Hairline rule that draws gracefully from left to right as it enters view.
 */
export function ThreadDivider({
  light = false,
  delay = 0.08,
}: {
  light?: boolean;
  delay?: number;
}) {
  return (
    <motion.hr
      className={`hairline ${light ? 'hairline--light' : ''}`}
      initial={{ scaleX: 0, opacity: 0.4 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={STAGE_REVEAL_VIEWPORT}
      transition={{ duration: 0.9, delay, ease: EASE_SILK }}
      style={{ transformOrigin: 'left center' }}
    />
  );
}

/**
 * 10. Exaggerated Feedback
 * Tasteful confirmation emblem that blooms and settles after key actions.
 */
export function ConfirmationBloom({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={FEEDBACK_BLOOM_VARIANTS}
      initial="initial"
      animate="animate"
      transition={SPRING_FOLLOW_THROUGH}
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
    >
      {children}
    </motion.div>
  );
}

/**
 * 3. Staging the Focus + 8. Secondary Action
 * Editorial photography frame with quiet zoom settle on hover (and touch-safe static rest).
 */
export function EditorialPhotoFrame({
  src,
  alt,
  aspectClass = 'frame-3-4',
  position = 'top',
  loading = 'lazy',
  badge,
}: {
  src: string;
  alt: string;
  aspectClass?: 'frame-3-4' | 'frame-4-3' | 'frame-16-9' | 'frame-1-1';
  position?: 'top' | 'center';
  loading?: 'lazy' | 'eager';
  badge?: string;
  interactive?: boolean;
}) {
  return (
    <div className={`${aspectClass} touch-zoom-frame`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        className={`frame-cover-img ${position === 'center' ? 'frame-cover-img--center' : ''} touch-zoom-img`}
      />
      {badge && (
        <span
          className="preview-tag"
          style={{ position: 'absolute', bottom: '0.85rem', left: '0.85rem', zIndex: 2 }}
        >
          {badge}
        </span>
      )}
    </div>
  );
}
