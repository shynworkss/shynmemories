"use client";

import { useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";

function subscribeVisibility(cb: () => void): () => void {
  if (typeof document === "undefined") return () => {};
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}

function getVisibilitySnapshot(): boolean {
  return document.visibilityState === "visible";
}

function getVisibilityServerSnapshot(): boolean {
  return true;
}

function WatercolorBirdSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 28"
      fill="none"
      className={className}
    >
      {/* Left wing stroke */}
      <path
        d="M24 18C18 10 10 7 3 9C9 12 15 15 21 20"
        stroke="#6E625B"
        strokeOpacity="0.58"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right wing stroke */}
      <path
        d="M24 18C30 9 38 6 45 8C39 11 33 15 26 20"
        stroke="#87927A"
        strokeOpacity="0.6"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Delicate bird body wash */}
      <ellipse
        cx="24"
        cy="19"
        rx="4"
        ry="1.8"
        fill="#6E625B"
        fillOpacity="0.32"
      />
    </svg>
  );
}

/**
 * Hand-painted watercolor swallow/dove pair gliding strictly in the upper open hero air space.
 * Never crosses couple names, countdown, or buttons. Pauses automatically when offscreen, tab hidden, or Calm Mode on.
 */
export function FlyingBirds({ active = true }: { active?: boolean }) {
  const { allowContinuous } = useShynMotionPreference();
  const pageVisible = useSyncExternalStore(
    subscribeVisibility,
    getVisibilitySnapshot,
    getVisibilityServerSnapshot
  );

  if (!allowContinuous || !active || !pageVisible) return null;

  return (
    <div
      aria-hidden="true"
      data-motion-decorative="true"
      className="pointer-events-none select-none absolute inset-x-0 top-2 z-0 mx-auto h-32 max-w-4xl overflow-hidden sm:top-4 sm:h-44"
    >
      {/* Lead bird — visible across mobile & desktop in upper sky band */}
      <motion.div
        initial={{ x: "-10%", y: 34, opacity: 0, rotate: -6 }}
        animate={{
          x: ["8%", "34%", "64%", "92%"],
          y: [36, 16, 22, 8],
          opacity: [0, 0.72, 0.65, 0],
          rotate: [-5, 3, -4, 2],
        }}
        transition={{
          duration: 10.5,
          delay: 0.9,
          repeat: Infinity,
          repeatDelay: 5,
          ease: "easeInOut",
        }}
        className="absolute left-0 top-0"
      >
        <div className="shyn-wing-glide">
          <WatercolorBirdSvg className="h-5 w-8 sm:h-6 sm:w-10" />
        </div>
      </motion.div>

      {/* Companion bird — slight scale & stagger on tablet/desktop */}
      <motion.div
        initial={{ x: "-14%", y: 52, opacity: 0, rotate: -4 }}
        animate={{
          x: ["4%", "28%", "56%", "86%"],
          y: [52, 34, 28, 18],
          opacity: [0, 0.52, 0.48, 0],
          rotate: [-3, 4, -2, 3],
        }}
        transition={{
          duration: 12,
          delay: 3.1,
          repeat: Infinity,
          repeatDelay: 6,
          ease: "easeInOut",
        }}
        className="hidden sm:block absolute left-0 top-0"
      >
        <div className="shyn-wing-glide" style={{ animationDelay: "0.4s" }}>
          <WatercolorBirdSvg className="h-4 w-7 opacity-80" />
        </div>
      </motion.div>
    </div>
  );
}
