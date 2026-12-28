"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";
import {
  createStaggerContainerVariants,
  fadeUpItemVariants,
  shynViewportOnce,
  subtleOpacityVariants,
} from "./motion-presets";

export function StaggerGroup({
  children,
  className,
  stagger = 0.1,
  delayChildren = 0.04,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}) {
  const { shouldAnimate, level } = useShynMotionPreference();

  if (!shouldAnimate) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={createStaggerContainerVariants(
        level === "reduced" ? 0.04 : stagger,
        delayChildren
      )}
      initial="hidden"
      whileInView="visible"
      viewport={shynViewportOnce}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { shouldAnimate, level } = useShynMotionPreference();

  if (!shouldAnimate) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={level === "reduced" ? subtleOpacityVariants : fadeUpItemVariants}
      className={className}
    >
      {children}
    </motion.div>
  );
}
