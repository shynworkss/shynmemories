"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function computeTimeLeft(targetIso: string): TimeLeft {
  const targetMs = new Date(targetIso).getTime();
  const nowMs = Date.now();
  const diff = targetMs - nowMs;

  if (!Number.isFinite(targetMs) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isPast: false };
}

export function CountdownTimer({
  targetIso,
  completedMessage = "The celebration has begun",
}: {
  targetIso: string;
  completedMessage?: string;
}) {
  const { shouldAnimate } = useShynMotionPreference();
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const initialTick = window.setTimeout(() => {
      setTimeLeft(computeTimeLeft(targetIso));
    }, 0);
    const timer = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(targetIso));
    }, 1000);
    return () => {
      window.clearTimeout(initialTick);
      window.clearInterval(timer);
    };
  }, [targetIso]);

  if (timeLeft?.isPast) {
    return (
      <div
        className="inline-flex items-center border-y border-[#D8C49B]/70 px-5 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-[#682536]"
        role="status"
      >
        {completedMessage}
      </div>
    );
  }

  const cells = [
    { label: "Days", value: timeLeft ? String(timeLeft.days).padStart(2, "0") : "--" },
    { label: "Hours", value: timeLeft ? String(timeLeft.hours).padStart(2, "0") : "--" },
    { label: "Mins", value: timeLeft ? String(timeLeft.minutes).padStart(2, "0") : "--" },
    { label: "Secs", value: timeLeft ? String(timeLeft.seconds).padStart(2, "0") : "--" },
  ];

  return (
    <div
      className="mx-auto grid max-w-[270px] grid-cols-4 divide-x divide-[#D8C49B]/70 border-y border-[#D8C49B]/50 py-1.5 sm:max-w-xs"
      aria-label="Countdown to wedding ceremony"
    >
      {cells.map((cell) => (
        <div key={cell.label} className="px-1.5 text-center">
          <div
            className="tabular-nums text-xl font-medium leading-none text-[#682536] sm:text-2xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {shouldAnimate ? (
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={cell.value}
                  initial={{ opacity: 0.45, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="inline-block tabular-nums"
                >
                  {cell.value}
                </motion.span>
              </AnimatePresence>
            ) : (
              cell.value
            )}
          </div>
          <div className="mt-1 text-[8.5px] font-medium uppercase tracking-[0.18em] text-[#81746C] sm:text-[9.5px]">
            {cell.label}
          </div>
        </div>
      ))}
    </div>
  );
}
