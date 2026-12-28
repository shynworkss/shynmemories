"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";
import { shynEase } from "@/components/invitation/animations/motion-presets";
import { FloatingPetals } from "@/components/invitation/animations/FloatingPetals";
import { GardenAtmosphere, RestingButterfly, RestingLeaf } from "@/components/invitation/GardenAtmosphere";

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

type EnvelopePhase = "sealed" | "opening" | "revealing" | "done";

function scrollToLandingTop() {
  try {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  } catch {
    window.scrollTo(0, 0);
  }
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
  const { shouldAnimate, allowContinuous } = useShynMotionPreference();
  const [phase, setPhase] = useState<EnvelopePhase>("sealed");
  const sealBtnRef = useRef<HTMLButtonElement>(null);
  const revealTimerRef = useRef<number | null>(null);
  const dismissTimerRef = useRef<number | null>(null);
  const storageKey = `shyn-opened-${weddingSlug}`;

  const clearTimers = useCallback(() => {
    if (revealTimerRef.current) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    if (dismissTimerRef.current) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
  }, []);

  const finishIntro = useCallback(() => {
    clearTimers();
    scrollToLandingTop();
    try {
      window.sessionStorage.setItem(storageKey, "1");
      document.documentElement.dataset.shynSkipIntro = "true";
    } catch {
      // Ignore storage access errors cleanly
    }
    window.dispatchEvent(new Event("shyn-intro-revealing"));
    setPhase("done");
  }, [clearTimers, storageKey]);

  // Sync repeat-visit session state cleanly on mount without triggering SSR hydration mismatch
  useEffect(() => {
    let alreadyOpened = false;
    try {
      alreadyOpened = window.sessionStorage.getItem(storageKey) === "1";
    } catch {
      alreadyOpened = false;
    }

    if (alreadyOpened) {
      document.documentElement.dataset.shynSkipIntro = "true";
      const t = window.setTimeout(() => {
        setPhase("done");
      }, 0);
      return () => window.clearTimeout(t);
    }
    document.documentElement.dataset.shynSkipIntro = "false";
    scrollToLandingTop();

    // Focus the wax seal button cleanly once dialog is ready
    const focusTimer = window.setTimeout(() => {
      sealBtnRef.current?.focus({ preventScroll: true });
    }, 120);

    return () => window.clearTimeout(focusTimer);
  }, [storageKey]);

  // Keep the underlying page locked at the top landing view while the envelope is active
  useEffect(() => {
    if (phase === "done" || document.documentElement.dataset.shynSkipIntro === "true") {
      return;
    }

    scrollToLandingTop();
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [phase]);

  // Clean up running timers if unmounted
  useEffect(() => clearTimers, [clearTimers]);

  // Escape key skips safely from anywhere during intro
  useEffect(() => {
    if (phase === "done") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        finishIntro();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [phase, finishIntro]);

  const handleWaxSealClick = () => {
    if (phase !== "sealed") return;

    scrollToLandingTop();

    if (!shouldAnimate) {
      finishIntro();
      return;
    }

    setPhase("opening");
    // Stage 1 (0 -> 1.18s): flap unfolds & invitation card glides out of the pocket
    // Stage 2 (1.18s -> 1.92s): envelope sinks away while card & backdrop dissolve seamlessly into hero
    revealTimerRef.current = window.setTimeout(() => {
      setPhase("revealing");
      window.dispatchEvent(new Event("shyn-intro-revealing"));
    }, 1180);
    dismissTimerRef.current = window.setTimeout(() => {
      finishIntro();
    }, 1920);
  };

  const isOpening = phase === "opening" || phase === "revealing";
  const isRevealing = phase === "revealing";

  return (
    <AnimatePresence
      onExitComplete={() => {
        scrollToLandingTop();
        document.getElementById("main-invitation")?.focus({ preventScroll: true });
        window.requestAnimationFrame(() => scrollToLandingTop());
      }}
    >
      {phase !== "done" ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Wedding invitation envelope for ${coupleTitle}`}
          data-shyn-envelope-overlay="true"
          data-envelope-phase={phase}
          initial={shouldAnimate ? { opacity: 1 } : false}
          animate={{ opacity: isRevealing ? 0 : 1 }}
          transition={{ duration: isRevealing ? 0.72 : 0.25, ease: shynEase }}
          exit={
            shouldAnimate
              ? { opacity: 0, transition: { duration: 0.08 } }
              : { opacity: 0, transition: { duration: 0.05 } }
          }
          className={`fixed inset-0 z-50 flex touch-none overscroll-none flex-col items-center justify-center overflow-hidden bg-[#F5EDE1] px-4 py-6 text-center ${
            isRevealing ? "pointer-events-none" : ""
          }`}
        >
          {/* Soft ambient paper halo + drifting butterflies, leaves, and petals behind the envelope */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,253,249,0.85),transparent_70%)]"
          />
          <GardenAtmosphere contained className="z-10" />
          <FloatingPetals variant="intro" active={allowContinuous && isOpening} className="fixed inset-0 z-15" />

          {/* Physical layered envelope stage */}
          <motion.div
            initial={
              shouldAnimate ? { opacity: 0, scale: 0.96, y: 14 } : false
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: shouldAnimate ? 0.55 : 0.08, ease: shynEase }}
            className="relative z-20 w-full max-w-[330px] pt-20 pb-3 sm:max-w-[390px] sm:pt-24"
            style={{ perspective: "1100px" }}
          >
            <div className="relative h-[205px] w-full sm:h-[245px]">
              {/* Layer 1: Envelope back panel + warm cotton lining */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={
                  isRevealing
                    ? { y: 44, opacity: 0, scale: 0.95 }
                    : { y: 0, opacity: 1, scale: 1 }
                }
                transition={{ duration: shouldAnimate ? 0.56 : 0.08, ease: shynEase }}
                className="absolute inset-0 z-10 rounded-2xl border border-[#D8C49B] bg-gradient-to-b from-[#EDE0CE] to-[#F4EAE0] shadow-[0_22px_50px_-14px_rgba(52,37,34,0.22)]"
              />

              {/* Layer 2: Inner invitation letter sliding cleanly out of the envelope pocket, then blooming into hero */}
              <motion.div
                data-envelope-letter="true"
                initial={false}
                animate={
                  isRevealing
                    ? { y: -40, opacity: 0, scale: 1.08 }
                    : isOpening
                      ? { y: -108, opacity: 1, scale: 1.02 }
                      : { y: 8, opacity: 0.96, scale: 0.97 }
                }
                transition={{
                  duration: isRevealing ? 0.68 : shouldAnimate ? 0.68 : 0.08,
                  delay: !isRevealing && isOpening && shouldAnimate ? 0.24 : 0,
                  ease: shynEase,
                }}
                className="absolute inset-x-3 bottom-3 top-2 z-20 flex flex-col items-center justify-center rounded-xl border border-[#D8C49B] bg-[#FFFDF9] px-4 py-4 shadow-md ring-1 ring-[#D8C49B]/35 sm:inset-x-4"
              >
                <RestingButterfly
                  tone="blush"
                  size="sm"
                  className="-top-3.5 -right-2.5 rotate-12 sm:-top-4 sm:-right-3"
                />
                <RestingLeaf
                  size="sm"
                  flip
                  className="-bottom-2 -left-2 rotate-12 sm:-bottom-2.5 sm:-left-2.5"
                />
                <motion.div
                  initial={false}
                  animate={isOpening ? { opacity: 1, y: 0 } : { opacity: 0.35, y: 6 }}
                  transition={{
                    duration: shouldAnimate ? 0.42 : 0.08,
                    delay: isOpening && shouldAnimate ? 0.62 : 0,
                    ease: shynEase,
                  }}
                  className="text-center"
                >
                  <p className="text-[9px] font-medium uppercase tracking-[0.26em] text-[#81746C] sm:text-[10px]">
                    {guestName ? `Warmly Inviting ${guestName}` : "Together with their families"}
                  </p>

                  <motion.h2
                    initial={false}
                    animate={isOpening ? { opacity: 1, y: 0 } : { opacity: 0.4, y: 6 }}
                    transition={{
                      duration: shouldAnimate ? 0.48 : 0.08,
                      delay: isOpening && shouldAnimate ? 0.76 : 0,
                      ease: shynEase,
                    }}
                    className="mt-1 pt-0.5 text-4xl font-normal leading-[1.15] text-[#342522] sm:text-5xl"
                    style={{ fontFamily: "var(--font-script)" }}
                  >
                    <span className="relative inline-block">
                      {coupleTitle}
                      <RestingButterfly
                        tone="sage"
                        size="sm"
                        className="-top-3 -right-5 rotate-6"
                      />
                    </span>
                  </motion.h2>

                  <motion.div
                    initial={false}
                    animate={isOpening ? { opacity: 1, y: 0 } : { opacity: 0.2, y: 4 }}
                    transition={{
                      duration: shouldAnimate ? 0.4 : 0.08,
                      delay: isOpening && shouldAnimate ? 0.94 : 0,
                      ease: shynEase,
                    }}
                    className="mt-1.5 flex flex-col items-center gap-1"
                  >
                    <span
                      aria-hidden="true"
                      className="h-px w-20 bg-gradient-to-r from-transparent via-[#B4935A] to-transparent"
                    />
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#682536]">
                      {weddingDateLabel}
                    </p>
                  </motion.div>
                </motion.div>
              </motion.div>

              {/* Layer 3: Front paper pocket with crisp V-fold seams hiding bottom of card (open top edge — no top border) */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={
                  isRevealing
                    ? { y: 44, opacity: 0, scale: 0.95 }
                    : { y: 0, opacity: 1, scale: 1 }
                }
                transition={{ duration: shouldAnimate ? 0.56 : 0.08, ease: shynEase }}
                className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-b-2xl border-x border-b border-[#D8C49B]/80"
              >
                <svg
                  viewBox="0 0 400 250"
                  preserveAspectRatio="none"
                  className="h-full w-full"
                >
                  {/* Left paper fold */}
                  <polygon points="0,0 200,132 0,250" fill="#F8F1E7" />
                  {/* Right paper fold */}
                  <polygon points="400,0 200,132 400,250" fill="#F5ECE0" />
                  {/* Bottom triangular front pocket */}
                  <polygon points="0,250 200,118 400,250" fill="#FFFDF9" />
                  {/* Hairline paper crease strokes */}
                  <line x1="0" y1="250" x2="200" y2="118" stroke="#D8C49B" strokeWidth="1" />
                  <line x1="400" y1="250" x2="200" y2="118" stroke="#D8C49B" strokeWidth="1" />
                </svg>

                {/* Subtle monogram watermark on lower pocket */}
                <div className="absolute inset-x-0 bottom-4 flex flex-col items-center">
                  <p className="text-[9px] font-medium uppercase tracking-[0.26em] text-[#81746C]">
                    {guestName ? `For ${guestName}` : "Save the Celebration"}
                  </p>
                  {!isOpening ? (
                    <p className="mt-0.5 text-[11px] font-medium text-[#682536]">
                      {weddingDateLabel}
                    </p>
                  ) : null}
                </div>
              </motion.div>

              {/* Layer 4: Top flap anchored at top edge — opens smoothly backward past letter */}
              <motion.div
                data-envelope-flap="true"
                data-flap-state={isOpening ? "open" : "closed"}
                initial={false}
                animate={
                  isRevealing
                    ? { rotateX: -168, zIndex: 15, y: 44, opacity: 0 }
                    : isOpening
                      ? { rotateX: -168, zIndex: 15, y: 0, opacity: 1 }
                      : { rotateX: 0, zIndex: 40, y: 0, opacity: 1 }
                }
                transition={{
                  rotateX: { duration: shouldAnimate ? 0.6 : 0.08, ease: shynEase },
                  zIndex: { delay: isOpening ? 0.25 : 0 },
                  y: { duration: 0.56, ease: shynEase },
                  opacity: { duration: 0.45, ease: shynEase },
                }}
                style={{
                  transformOrigin: "top center",
                  transformStyle: "preserve-3d",
                }}
                className="pointer-events-none absolute inset-x-0 top-0 h-[58%]"
              >
                <svg
                  viewBox="0 0 400 145"
                  preserveAspectRatio="none"
                  className="h-full w-full drop-shadow-[0_6px_12px_rgba(52,37,34,0.12)]"
                >
                  <path
                    d="M1,1 L399,1 L208,136 C203,140 197,140 192,136 Z"
                    fill="#FFF9F1"
                    stroke="#D8C49B"
                    strokeWidth="1.2"
                  />
                </svg>
              </motion.div>

              {/* Layer 5: Interactive burgundy wax seal centered over the closed flap tip */}
              <div className="pointer-events-none absolute inset-x-0 top-[54%] z-50 flex -translate-y-1/2 justify-center">
                <motion.button
                  ref={sealBtnRef}
                  type="button"
                  onClick={handleWaxSealClick}
                  disabled={isOpening}
                  whileTap={shouldAnimate ? { scale: 0.94 } : undefined}
                  animate={
                    isOpening
                      ? { scale: 1.08, opacity: 0, y: -18 }
                      : { scale: 1, opacity: 1, y: 0 }
                  }
                  transition={{
                    duration: shouldAnimate ? 0.36 : 0.08,
                    ease: shynEase,
                  }}
                  aria-label={`Open wedding invitation for ${coupleTitle}`}
                  className="pointer-events-auto relative flex h-20 w-20 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br from-[#7F2E42] via-[#682536] to-[#4A1825] text-[#FAF2E8] shadow-[0_10px_24px_rgba(75,25,38,0.38)] ring-4 ring-[#D8C49B]/55 transition-shadow hover:ring-[#B4935A]"
                >
                  {/* Gold sparkle halo during release */}
                  {isOpening && shouldAnimate ? (
                    <motion.span
                      aria-hidden="true"
                      initial={{ opacity: 0.65, scale: 0.85 }}
                      animate={{ opacity: 0, scale: 1.55 }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      className="pointer-events-none absolute inset-0 rounded-full border border-[#D8C49B]"
                    />
                  ) : null}

                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-1.5 rounded-full border border-[#D8C49B]/45 ${
                      allowContinuous && !isOpening ? "shyn-seal-shimmer" : ""
                    }`}
                  />
                  <span
                    className="relative text-base font-semibold tracking-[0.12em]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {monogramText}
                  </span>
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Instruction + always-available Skip action */}
          <motion.div
            initial={false}
            animate={isRevealing ? { opacity: 0, y: 8 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: shynEase }}
            className="relative z-50 mt-2 flex flex-col items-center gap-2"
          >
            <p className="text-xs font-medium tracking-wide text-[#682536]">
              {isOpening ? `Opening ${coupleTitle}'s invitation…` : "Tap the wax seal to open"}
            </p>
            <button
              type="button"
              onClick={finishIntro}
              className="min-h-[44px] rounded-full px-4 py-2 text-xs font-medium text-[#6E625B] underline decoration-[#D8C49B] underline-offset-4 transition-colors hover:text-[#342522]"
            >
              Skip animation
            </button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
