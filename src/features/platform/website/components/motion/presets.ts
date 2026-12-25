import { stagger, type Variants } from 'motion/react';

/** Soft ease-out used by every entrance on the website. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Fade in while rising a little. Children of a `group` use it. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};

/** Parent that starts its children one after another. */
export const group = (interval = 0.08, startDelay = 0): Variants => ({
  hidden: {},
  show: { transition: { delayChildren: stagger(interval, { startDelay }) } },
});

/**
 * Props that play the entrance once, when the element scrolls into view.
 * A small `amount` means tall sections still start before they are fully on screen.
 */
export const onceInView = {
  initial: 'hidden',
  whileInView: 'show',
  viewport: { once: true, amount: 0.15 },
} as const;

/** Small lift on hover, for cards and buttons. */
export const hoverLift = {
  whileHover: { y: -3 },
  transition: { duration: 0.2, ease: EASE_OUT },
} as const;
