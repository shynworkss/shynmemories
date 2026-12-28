"use client";

import { useContext, useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";
import type { AnimationIntensity } from "@/types/wedding";
import { MotionIntensityContext } from "@/components/invitation/animations/MotionIntensityContext";

export type ShynMotionLevel = "full" | "reduced" | "off";

export interface ShynMotionPreference {
  level: ShynMotionLevel;
  osReduced: boolean;
  calmMode: boolean;
  shouldAnimate: boolean;
  allowContinuous: boolean;
  intensity: AnimationIntensity;
  toggleCalmMode: () => void;
  setCalmMode: (value: boolean) => void;
}

const STORAGE_KEY = "shyn-reduced-motion";
const EVENT_NAME = "shyn-motion-change";

function subscribeCalmMode(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENT_NAME, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT_NAME, callback);
    window.removeEventListener("storage", callback);
  };
}

function getCalmModeSnapshot(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getCalmModeServerSnapshot(): boolean {
  return false;
}

export function setShynCalmMode(next: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, String(next));
  } catch {
    // Ignore storage quota / sandbox restrictions cleanly
  }
  document.documentElement.dataset.reducedMotion = next ? "true" : "false";
  window.dispatchEvent(new Event(EVENT_NAME));
}

/**
 * Single unified motion preference hook combining:
 * 1) OS prefers-reduced-motion
 * 2) User SHYN Calm Mode toggle (reactive across all components without refresh)
 * 3) Wedding themeConfig.animationIntensity ("reduced" | "standard" | "expressive")
 */
export function useShynMotionPreference(
  overrideIntensity?: AnimationIntensity
): ShynMotionPreference {
  const osReduced = Boolean(useReducedMotion());
  const calmMode = useSyncExternalStore(
    subscribeCalmMode,
    getCalmModeSnapshot,
    getCalmModeServerSnapshot
  );
  const contextIntensity = useContext(MotionIntensityContext);
  const intensity: AnimationIntensity = overrideIntensity ?? contextIntensity;

  const isTurnedOff = osReduced || calmMode;
  const level: ShynMotionLevel = isTurnedOff
    ? "off"
    : intensity === "reduced"
      ? "reduced"
      : "full";

  return {
    level,
    osReduced,
    calmMode,
    shouldAnimate: !isTurnedOff,
    allowContinuous: level === "full",
    intensity,
    toggleCalmMode: () => setShynCalmMode(!calmMode),
    setCalmMode: setShynCalmMode,
  };
}
