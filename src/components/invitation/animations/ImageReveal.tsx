"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";
import { shynEase, shynMotion, shynViewportOnce } from "./motion-presets";

export function ImageReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const { shouldAnimate, level } = useShynMotionPreference();

  if (!shouldAnimate) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={
        level === "reduced"
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.96, clipPath: "inset(5% 2% 2% 2% round 16px)" }
      }
      whileInView={{
        opacity: 1,
        scale: 1,
        clipPath: "inset(0% 0% 0% 0% round 16px)",
      }}
      viewport={shynViewportOnce}
      transition={{
        duration: level === "reduced" ? shynMotion.fast : 0.65,
        delay,
        ease: shynEase,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
