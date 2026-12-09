import type { Transition } from 'motion/react';

/**
 * Apple-calibrated spring presets (WWDC Designing Fluid Interfaces).
 * Default UI transitions are critically damped (bounce: 0) for calm,
 * interruptible motion; momentum/drag releases use subtle bounce (~0.2).
 */
export const SPRING_DEFAULT: Transition = {
  type: 'spring',
  bounce: 0,
  duration: 0.35,
};

export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  bounce: 0,
  duration: 0.25,
};

export const SPRING_SHEET: Transition = {
  type: 'spring',
  bounce: 0.08,
  duration: 0.38,
};

export const SPRING_MOMENTUM: Transition = {
  type: 'spring',
  bounce: 0.2,
  duration: 0.4,
};

/**
 * Apple momentum projection formula:
 * Projects where a gesture is going based on release velocity (px/s).
 */
export function projectMomentum(initialVelocity: number, decelerationRate = 0.998): number {
  return ((initialVelocity / 1000) * decelerationRate) / (1 - decelerationRate);
}
