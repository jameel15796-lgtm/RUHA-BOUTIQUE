/**
 * RUHA BOUTIQUE — 10 Principles of Animation Motion Language
 * Every principle is tuned for restrained international luxury (no cartoonish bounce)
 * and paired with MotionConfig reducedMotion="user" at the app root.
 */

// 6. Slow In, Slow Out — Silk-like natural acceleration and long calm deceleration
export const EASE_SILK: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_HEIRLOOM: [number, number, number, number] = [0.65, 0, 0.35, 1];

// 9. Snappy Timing — Crisp refined timing for tactile controls
export const TIMING_SNAPPY = 0.22;
export const TIMING_BASE = 0.45;
export const TIMING_EDITORIAL = 0.85;

// 5. Follow-through — Gentle spring settling after primary motion completes
export const SPRING_FOLLOW_THROUGH = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 26,
  mass: 0.9,
};

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.65,
};

// 1. Squash and Stretch — Subtle elastic press deformation on buttons & icons
export const SQUASH_STRETCH_TAP = {
  scaleX: 1.032,
  scaleY: 0.958,
  transition: { duration: 0.12, ease: EASE_SILK },
};

// 2. Anticipation — Subtle preparatory recoil before forward motion on CTAs
export const ANTICIPATION_HOVER = {
  scale: 0.992,
  y: -2,
  transition: { duration: 0.16, ease: EASE_HEIRLOOM },
};

// 4. Pose to Pose — Intentional start, resting, and exit states for pages
export const PAGE_POSE_VARIANTS = {
  initial: { opacity: 0, y: 18 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.56, ease: EASE_SILK },
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: { duration: 0.26, ease: EASE_HEIRLOOM },
  },
};

// 3. Staging the Focus — Reveal primary content cleanly without visual noise
export const STAGE_REVEAL_VIEWPORT = {
  once: true,
  amount: 'some' as const,
};

// 7. Moving in Arcs — Curved trajectory reveal (inspired by needle & draped silk arcs)
export const ARC_MENU_ITEM_VARIANTS = {
  closed: { opacity: 0, x: -24, y: 18, rotate: -1.5 },
  open: (index: number) => ({
    opacity: 1,
    x: 0,
    y: 0,
    rotate: 0,
    transition: {
      delay: 0.08 + index * 0.055,
      duration: 0.52,
      ease: EASE_SILK,
    },
  }),
};

// 10. Exaggerated Feedback — Tasteful confirmatory bloom for key actions
export const FEEDBACK_BLOOM_VARIANTS = {
  initial: { scale: 0.68, opacity: 0 },
  animate: {
    scale: [0.68, 1.12, 1],
    opacity: [0, 1, 1],
    transition: { duration: 0.48, ease: EASE_SILK },
  },
};
