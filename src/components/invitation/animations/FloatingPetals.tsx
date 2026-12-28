"use client";

import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";

interface PetalSpec {
  id: string;
  left: string;
  top: string;
  size: number;
  rotateStart: number;
  duration: string;
  delay: string;
  fill: string;
  opacity: number;
  mobileVisible: boolean;
}

const HERO_PETALS: PetalSpec[] = [
  {
    id: "p1",
    left: "12%",
    top: "6%",
    size: 16,
    rotateStart: -18,
    duration: "11.5s",
    delay: "0s",
    fill: "#E8C5B8",
    opacity: 0.62,
    mobileVisible: true,
  },
  {
    id: "p2",
    left: "84%",
    top: "10%",
    size: 14,
    rotateStart: 24,
    duration: "13s",
    delay: "2.4s",
    fill: "#D8C49B",
    opacity: 0.55,
    mobileVisible: true,
  },
  {
    id: "p3",
    left: "24%",
    top: "14%",
    size: 12,
    rotateStart: 10,
    duration: "12.2s",
    delay: "4.6s",
    fill: "#F0DFD3",
    opacity: 0.68,
    mobileVisible: false,
  },
  {
    id: "p4",
    left: "76%",
    top: "4%",
    size: 15,
    rotateStart: -28,
    duration: "10.8s",
    delay: "1.4s",
    fill: "#E3B6A9",
    opacity: 0.52,
    mobileVisible: true,
  },
  {
    id: "p5",
    left: "6%",
    top: "26%",
    size: 13,
    rotateStart: 32,
    duration: "14s",
    delay: "3.3s",
    fill: "#D8C49B",
    opacity: 0.48,
    mobileVisible: false,
  },
];

const INTRO_PETALS: PetalSpec[] = [
  HERO_PETALS[0],
  HERO_PETALS[1],
  HERO_PETALS[3],
];

/**
 * Lightweight, deterministic organic watercolor SVG petals.
 * Automatically disables under Calm Mode, OS reduced motion, or reduced animation intensity.
 */
export function FloatingPetals({
  variant = "hero",
  active = true,
  className = "",
}: {
  variant?: "hero" | "intro";
  active?: boolean;
  className?: string;
}) {
  const { allowContinuous } = useShynMotionPreference();

  if (!allowContinuous || !active) return null;

  const petals = variant === "intro" ? INTRO_PETALS : HERO_PETALS;

  return (
    <div
      aria-hidden="true"
      data-motion-decorative="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      {petals.map((petal) => (
        <svg
          key={petal.id}
          viewBox="0 0 24 24"
          width={petal.size}
          height={petal.size}
          fill="none"
          className={`shyn-petal-float absolute ${
            petal.mobileVisible ? "block" : "hidden sm:block"
          }`}
          style={{
            left: petal.left,
            top: petal.top,
            opacity: petal.opacity,
            animationDuration: petal.duration,
            animationDelay: petal.delay,
          }}
        >
          <path
            d="M12 2C16.8 5.2 19.2 10.6 17.6 15.8C16.2 20.1 12 22 12 22C12 22 7.8 20.1 6.4 15.8C4.8 10.6 7.2 5.2 12 2Z"
            fill={petal.fill}
            transform={`rotate(${petal.rotateStart} 12 12)`}
          />
          <path
            d="M12 5C12.7 9.5 12.6 14.5 12 19.5"
            stroke="#FFFDF9"
            strokeOpacity="0.45"
            strokeWidth="0.9"
            strokeLinecap="round"
            transform={`rotate(${petal.rotateStart} 12 12)`}
          />
        </svg>
      ))}
    </div>
  );
}
