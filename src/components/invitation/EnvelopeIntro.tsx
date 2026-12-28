"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export function CoupleMonogramCrest({
  initials,
  size = "md",
}: {
  initials: string;
  size?: "sm" | "md" | "lg";
}) {
  const dims =
    size === "sm"
      ? "h-12 w-12 text-xs"
      : size === "lg"
        ? "h-24 w-24 text-lg"
        : "h-16 w-16 text-sm";

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full ${dims}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none">
        <circle cx="50" cy="50" r="44" stroke="#B4935A" strokeWidth="1" strokeOpacity="0.65" />
        <circle
          cx="50"
          cy="50"
          r="39"
          stroke="#B4935A"
          strokeWidth="0.75"
          strokeDasharray="2 3"
          strokeOpacity="0.6"
        />
        {/* Delicate botanical wreath leaves at bottom */}
        <path
          d="M26 76C34 86 66 86 74 76"
          stroke="#87927A"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <ellipse cx="34" cy="80" rx="5" ry="2.2" transform="rotate(-24 34 80)" fill="#87927A" fillOpacity="0.7" />
        <ellipse cx="66" cy="80" rx="5" ry="2.2" transform="rotate(24 66 80)" fill="#87927A" fillOpacity="0.7" />
        <circle cx="50" cy="84" r="2.2" fill="#682536" />
      </svg>
      <span
        className="relative font-medium tracking-[0.12em] text-[#682536]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {initials}
      </span>
    </div>
  );
}

export function EnvelopeIntro({
  weddingSlug,
  coupleTitle,
  monogramText,
  guestName,
  weddingDateLabel,
}: {
  weddingSlug: string;
  coupleTitle: string;
  monogramText: string;
  guestName?: string | null;
  weddingDateLabel: string;
}) {
  const prefersReduced = useReducedMotion();
  const [opened, setOpened] = useState(true);
  const sealBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Only show the tactile envelope once per browser session (and skip if reduced motion)
    if (prefersReduced) return;
    const key = `shyn-opened-${weddingSlug}`;
    const alreadyOpened = window.sessionStorage.getItem(key) === "1";
    if (!alreadyOpened) {
      const t = window.setTimeout(() => {
        setOpened(false);
        window.setTimeout(() => sealBtnRef.current?.focus(), 60);
      }, 0);
      return () => window.clearTimeout(t);
    }
  }, [prefersReduced, weddingSlug]);

  useEffect(() => {
    if (opened) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        window.sessionStorage.setItem(`shyn-opened-${weddingSlug}`, "1");
        setOpened(true);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [opened, weddingSlug]);

  const handleOpen = () => {
    window.sessionStorage.setItem(`shyn-opened-${weddingSlug}`, "1");
    setOpened(true);
  };

  return (
    <AnimatePresence>
      {!opened ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Wedding invitation envelope for ${coupleTitle}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: "easeInOut" } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F4ECE1] px-5 text-center"
        >
          {/* Subtle linen envelope frame */}
          <motion.div
            initial={{ scale: 0.96, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-[#D8C49B] bg-[#FFFDF9] px-6 py-10 shadow-xl"
          >
            {/* Top envelope triangle flap accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-24 border-b border-[#E7D9C9] bg-gradient-to-b from-[#F8F0E7] to-[#FFFDF9]"
              style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
            />

            <div className="relative z-10 space-y-4 pt-6">
              <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#81746C]">
                {guestName ? `Warmly Inviting ${guestName}` : "A Wedding Invitation"}
              </p>

              <h2
                className="text-5xl font-normal text-[#342522]"
                style={{ fontFamily: "var(--font-script)" }}
              >
                {coupleTitle}
              </h2>

              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#6E625B]">
                {weddingDateLabel}
              </p>

              <div className="pt-3">
                <button
                  ref={sealBtnRef}
                  type="button"
                  onClick={handleOpen}
                  className="group relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#7B2D40] via-[#682536] to-[#4B1926] text-[#F8F0E7] shadow-lg ring-4 ring-[#D8C49B]/40 transition-transform duration-300 hover:scale-105 active:scale-95"
                  aria-label="Tap wax seal to open invitation"
                >
                  <span
                    className="text-base font-semibold tracking-[0.12em]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {monogramText}
                  </span>
                </button>
              </div>

              <p className="pt-1 text-xs font-medium text-[#682536]">
                Tap the wax seal to open
              </p>
            </div>
          </motion.div>

          <button
            type="button"
            onClick={handleOpen}
            className="mt-5 text-xs font-medium text-[#6E625B] underline decoration-[#D8C49B] underline-offset-4 hover:text-[#682536]"
          >
            Skip animation
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
