"use client";

import { useReducedMotion, motion, useScroll, useSpring } from "motion/react";

export function BotanicalBranch({
  side = "left",
  variant = "olive",
  className = "",
}: {
  side?: "left" | "right";
  variant?: "olive" | "lavender" | "marigold";
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const isRight = side === "right";
  const leafFill =
    variant === "marigold"
      ? "#D49B2A"
      : variant === "lavender"
        ? "#8E84A8"
        : "#87927A";
  const blossomFill =
    variant === "marigold"
      ? "#E8A328"
      : variant === "lavender"
        ? "#B2A4CC"
        : "#E3B6A9";

  return (
    <div
      aria-hidden="true"
      data-motion-decorative="true"
      className={`pointer-events-none select-none ${
        prefersReduced
          ? ""
          : isRight
            ? "shyn-leaf-sway-reverse"
            : "shyn-leaf-sway"
      } ${className}`}
    >
      <svg
        viewBox="0 0 180 220"
        fill="none"
        className={`h-full w-full ${isRight ? "-scale-x-100" : ""}`}
      >
        <path
          d="M10 8C46 54 82 110 134 186"
          stroke="#7A866E"
          strokeOpacity="0.48"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M52 62C74 56 96 62 112 76"
          stroke="#7A866E"
          strokeOpacity="0.35"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <path
          d="M36 38C45 32 54 34 62 44C52 49 43 47 36 38Z"
          fill={leafFill}
          fillOpacity="0.32"
        />
        <path
          d="M58 76C72 72 82 78 88 90C74 94 64 88 58 76Z"
          fill="#87927A"
          fillOpacity="0.28"
        />
        <path
          d="M84 114C96 106 108 108 116 118C104 124 92 122 84 114Z"
          fill={leafFill}
          fillOpacity="0.32"
        />
        <path
          d="M102 146C116 142 126 148 130 160C116 164 106 158 102 146Z"
          fill="#87927A"
          fillOpacity="0.28"
        />
        <circle cx="30" cy="26" r="8.5" fill={blossomFill} fillOpacity="0.42" />
        <circle cx="30" cy="26" r="3.5" fill="#FFFDF9" fillOpacity="0.75" />
        <circle cx="88" cy="70" r="6" fill={blossomFill} fillOpacity="0.36" />
        <circle cx="128" cy="178" r="5" fill="#D8C49B" fillOpacity="0.45" />
      </svg>
    </div>
  );
}

export function ScrollProgressRibbon() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      data-motion-decorative="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-gradient-to-r from-[#B4935A] via-[#682536] to-[#87927A]"
    />
  );
}

export function BotanicalVineDivider() {
  const prefersReduced = useReducedMotion();

  return (
    <div className="my-2 flex items-center justify-center py-2" aria-hidden="true">
      <svg viewBox="0 0 260 28" className="h-6 w-52 sm:w-64" fill="none">
        <motion.path
          d="M12 14 C60 4, 95 24, 130 14 C165 4, 200 24, 248 14"
          stroke="#B4935A"
          strokeOpacity="0.6"
          strokeWidth="1.2"
          strokeLinecap="round"
          initial={prefersReduced ? false : { pathLength: 0, opacity: 0.2 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
        <motion.circle
          cx="130"
          cy="14"
          r="3.2"
          fill="#682536"
          initial={prefersReduced ? false : { scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.35, delay: 0.45 }}
        />
        <motion.ellipse
          cx="96"
          cy="14"
          rx="6"
          ry="2.5"
          transform="rotate(-22 96 14)"
          fill="#87927A"
          fillOpacity="0.7"
          initial={prefersReduced ? false : { scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.35, delay: 0.35 }}
        />
        <motion.ellipse
          cx="164"
          cy="14"
          rx="6"
          ry="2.5"
          transform="rotate(22 164 14)"
          fill="#87927A"
          fillOpacity="0.7"
          initial={prefersReduced ? false : { scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.35, delay: 0.55 }}
        />
      </svg>
    </div>
  );
}
