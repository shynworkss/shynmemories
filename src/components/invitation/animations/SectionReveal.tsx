"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";
import { shynEase, shynMotion, shynViewportOnce } from "./motion-presets";

export function SectionReveal({
  children,
  className,
  delay = 0,
  yOffset = 18,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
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
          : { opacity: 0, y: yOffset }
      }
      whileInView={{ opacity: 1, y: 0 }}
      viewport={shynViewportOnce}
      transition={{
        duration: level === "reduced" ? shynMotion.fast : shynMotion.standard,
        delay,
        ease: shynEase,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
