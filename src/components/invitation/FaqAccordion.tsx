"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { FaqItem } from "@/types/wedding";
import { BotanicalVineDivider } from "./BotanicalSway";
import { RestingLeaf } from "./GardenAtmosphere";
import { SectionReveal } from "./animations/SectionReveal";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";
import { shynEase, shynMotion } from "./animations/motion-presets";

export function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  const { shouldAnimate } = useShynMotionPreference();
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  if (faqs.length === 0) return null;

  return (
    <section id="faqs" className="border-b border-[#E7D9C9]/70 bg-transparent py-10 sm:py-16">
      <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6">
        <SectionReveal className="text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#81746C]">
            Helpful Details
          </p>
          <h2
            className="mt-1 pt-1 text-4xl font-normal leading-[1.18] text-[#342522] sm:text-5xl"
            style={{ fontFamily: "var(--font-script)" }}
          >
            Frequently Asked Questions
          </h2>
          <BotanicalVineDivider />
        </SectionReveal>

        <div className="relative z-10 mt-7 divide-y divide-[#E7D9C9] rounded-2xl border border-[#E7D9C9] bg-[#FFFDF9]">
          <RestingLeaf size="sm" className="-top-3 right-5 rotate-12" />
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            const panelId = `faq-panel-${faq.id}`;
            return (
              <div key={faq.id} className="px-5 py-1 sm:px-6">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 py-3 text-left text-base font-medium text-[#342522] transition-colors hover:text-[#682536]"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#B4935A] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={panelId}
                      initial={shouldAnimate ? { height: 0, opacity: 0 } : false}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={shouldAnimate ? { height: 0, opacity: 0 } : undefined}
                      transition={{
                        duration: shouldAnimate ? shynMotion.fast : 0.01,
                        ease: shynEase,
                      }}
                      className="overflow-hidden"
                    >
                      <p className="pb-4 text-sm leading-relaxed text-[#6E625B]">
                        {faq.answer}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
