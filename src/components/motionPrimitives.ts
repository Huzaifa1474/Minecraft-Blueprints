import type { Transition } from 'framer-motion';

/**
 * Calibrated Framer Motion physics for CraftBlueprint 3D.
 * Designed around crisp architectural joinery: responsive, zero bounce bloat, 60 FPS.
 */
export const SPRING_PILL: Transition = {
  type: 'spring',
  stiffness: 460,
  damping: 36,
  mass: 0.8,
};

export const SPRING_CARD: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 30,
  mass: 0.85,
};

export const SPRING_PANEL: Transition = {
  type: 'spring',
  stiffness: 340,
  damping: 32,
  mass: 0.9,
};

export const EASE_ATELIER: Transition = {
  duration: 0.32,
  ease: [0.22, 1, 0.36, 1],
};

export const EASE_HERO: Transition = {
  duration: 0.52,
  ease: [0.22, 1, 0.36, 1],
};

export const VIEWPORT_ONCE = {
  once: true,
  margin: '-64px',
} as const;
