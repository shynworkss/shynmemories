import type { Transition, Variants } from "motion/react";

export const shynEase = [0.22, 1, 0.36, 1] as const;

export const shynMotion = {
  fast: 0.22,
  standard: 0.55,
  expressive: 0.8,
  stagger: 0.10,
} as const;

export const shynViewportOnce = {
  once: true,
  amount: 0.18,
} as const;

export const shynStandardTransition: Transition = {
  duration: shynMotion.standard,
  ease: shynEase,
};

export const shynExpressiveTransition: Transition = {
  duration: shynMotion.expressive,
  ease: shynEase,
};

export function createStaggerContainerVariants(
  staggerChildren: number = shynMotion.stagger,
  delayChildren: number = 0.04
): Variants {
  return {
    hidden: {},
    visible: {
      transition: {
        staggerChildren,
        delayChildren,
      },
    },
  };
}

export const fadeUpItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 22,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: shynMotion.standard,
      ease: shynEase,
    },
  },
};

export const subtleOpacityVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: shynMotion.fast,
      ease: "easeOut",
    },
  },
};
