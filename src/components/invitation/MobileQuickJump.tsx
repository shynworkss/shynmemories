"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";

/**
 * Appears ONLY after the hero CTA row (#hero-actions) has scrolled completely
 * above the viewport, and hides cleanly when #rsvp is visible on screen —
 * guaranteeing zero button overlap on screen 1 or at the RSVP form.
 */
export function MobileQuickJump({ showStory }: { showStory: boolean }) {
  const { shouldAnimate } = useShynMotionPreference();
  const [heroPast, setHeroPast] = useState(false);
  const [rsvpInView, setRsvpInView] = useState(false);

  useEffect(() => {
    const heroEl = document.getElementById("hero-actions");
    const rsvpEl = document.getElementById("rsvp");

    const heroObs = heroEl
      ? new IntersectionObserver(
          ([entry]) => {
            // Only show dock when hero CTA row has scrolled off the TOP of screen
            const scrolledPastTop = !entry.isIntersecting && entry.boundingClientRect.top < 80;
            setHeroPast(scrolledPastTop);
          },
          { threshold: 0 }
        )
      : null;

    const rsvpObs = rsvpEl
      ? new IntersectionObserver(
          ([entry]) => {
            setRsvpInView(entry.isIntersecting);
          },
          { threshold: 0.1 }
        )
      : null;

    if (heroEl && heroObs) heroObs.observe(heroEl);
    if (rsvpEl && rsvpObs) rsvpObs.observe(rsvpEl);

    return () => {
      heroObs?.disconnect();
      rsvpObs?.disconnect();
    };
  }, []);

  const visible = heroPast && !rsvpInView;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.nav
          aria-label="Quick section jump"
          initial={shouldAnimate ? { opacity: 0, y: 18 } : false}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldAnimate ? { opacity: 0, y: 18 } : undefined}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[#D8C49B] bg-[#FFFDF9]/95 px-2 py-1.5 shadow-md backdrop-blur-sm md:hidden"
          style={{ marginBottom: "env(safe-area-inset-bottom)" }}
        >
          {showStory ? (
            <a
              href="#story"
              className="rounded-full px-3 py-1.5 text-[11px] font-medium text-[#342522] hover:text-[#682536]"
            >
              Story
            </a>
          ) : null}
          <a
            href="#celebrations"
            className="rounded-full px-3 py-1.5 text-[11px] font-medium text-[#342522] hover:text-[#682536]"
          >
            Events
          </a>
          <a
            href="#venue"
            className="rounded-full px-3 py-1.5 text-[11px] font-medium text-[#342522] hover:text-[#682536]"
          >
            Venue
          </a>
          <a
            href="#rsvp"
            className="rounded-full bg-[#3B4A2F] px-3.5 py-1.5 text-[11px] font-medium text-[#FFFDF9]"
          >
            RSVP
          </a>
        </motion.nav>
      ) : null}
    </AnimatePresence>
  );
}
