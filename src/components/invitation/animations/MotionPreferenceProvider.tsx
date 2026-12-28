"use client";

import { useEffect, type ReactNode } from "react";
import type { AnimationIntensity } from "@/types/wedding";
import { MotionIntensityContext } from "./MotionIntensityContext";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";

function MotionAttributesSync({ intensity }: { intensity: AnimationIntensity }) {
  const { calmMode, level } = useShynMotionPreference(intensity);

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = calmMode ? "true" : "false";
    document.documentElement.dataset.motionLevel = level;
  }, [calmMode, level]);

  return null;
}

export function MotionPreferenceProvider({
  animationIntensity = "standard",
  children,
}: {
  animationIntensity?: AnimationIntensity;
  children: ReactNode;
}) {
  return (
    <MotionIntensityContext.Provider value={animationIntensity}>
      <MotionAttributesSync intensity={animationIntensity} />
      {children}
    </MotionIntensityContext.Provider>
  );
}
