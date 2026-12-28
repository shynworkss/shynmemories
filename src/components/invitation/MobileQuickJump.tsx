"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";

type SectionKey = "story" | "celebrations" | "venue" | "rsvp";

/**
 * Floating mobile section quick-jump dock.
 * Appears once the hero CTA row (#hero-actions) scrolls past the top,
 * stays fixed at the bottom across all sections, and highlights the active section.
 */
export function MobileQuickJump({ showStory }: { showStory: boolean }) {
  const { shouldAnimate } = useShynMotionPreference();
  const [heroPast, setHeroPast] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionKey>("celebrations");

  useEffect(() => {
    const heroEl = document.getElementById("hero-actions");
    const sectionIds: SectionKey[] = showStory
      ? ["story", "celebrations", "venue", "rsvp"]
      : ["celebrations", "venue", "rsvp"];

    const updateFromScroll = () => {
      if (heroEl) {
        setHeroPast(heroEl.getBoundingClientRect().top < 80);
      }

      const viewportFocus = window.innerHeight * 0.42;
      let current: SectionKey = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= viewportFocus) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    updateFromScroll();
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
    };
  }, [showStory]);

  const items: { id: SectionKey; label: string; href: string }[] = [
    ...(showStory ? [{ id: "story" as const, label: "Story", href: "#story" }] : []),
    { id: "celebrations", label: "Events", href: "#celebrations" },
    { id: "venue", label: "Venue", href: "#venue" },
    { id: "rsvp", label: "RSVP", href: "#rsvp" },
  ];

  return (
    <AnimatePresence>
      {heroPast ? (
        <nav
          aria-label="Quick section jump"
          className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex justify-center px-3 md:hidden"
          style={{ marginBottom: "env(safe-area-inset-bottom)" }}
        >
          <motion.div
            initial={shouldAnimate ? { opacity: 0, y: 18 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldAnimate ? { opacity: 0, y: 18 } : undefined}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="pointer-events-auto flex items-center gap-1 rounded-full border border-[#D8C49B] bg-[#FFFDF9]/95 px-2 py-1.5 shadow-md backdrop-blur-sm"
          >
            {items.map((item) => {
              const isActive = activeSection === item.id;
              const isRsvp = item.id === "rsvp";
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  className={
                    isActive
                      ? "rounded-full bg-[#3B4A2F] px-3.5 py-1.5 text-[11px] font-medium text-[#FFFDF9] transition-colors"
                      : isRsvp
                        ? "rounded-full border border-[#3B4A2F]/35 px-3.5 py-1.5 text-[11px] font-medium text-[#3B4A2F] transition-colors hover:bg-[#3B4A2F]/10"
                        : "rounded-full px-3 py-1.5 text-[11px] font-medium text-[#342522] transition-colors hover:text-[#682536]"
                  }
                >
                  {item.label}
                </a>
              );
            })}
          </motion.div>
        </nav>
      ) : null}
    </AnimatePresence>
  );
}
