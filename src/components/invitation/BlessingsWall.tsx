"use client";

import { motion } from "motion/react";
import { MessageSquareHeart } from "lucide-react";
import { BotanicalVineDivider } from "./BotanicalSway";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";
import { shynEase, shynMotion, shynViewportOnce } from "./animations/motion-presets";

export interface PublicBlessingNote {
  id: string;
  guestName: string;
  message: string;
}

export function BlessingsWall({
  coupleTitle,
  blessings,
}: {
  coupleTitle: string;
  blessings: PublicBlessingNote[];
}) {
  const { shouldAnimate, level } = useShynMotionPreference();
  if (blessings.length === 0) return null;

  return (
    <section
      id="blessings"
      className="border-b border-[#E7D9C9]/70 bg-[#FFFDF9]/50 py-10 sm:py-14"
    >
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <p className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.24em] text-[#81746C]">
            <MessageSquareHeart className="h-3.5 w-3.5 text-[#B4935A]" aria-hidden="true" />
            Love Notes
          </p>
          <h2
            className="mt-1 text-4xl font-normal text-[#342522] sm:text-5xl"
            style={{ fontFamily: "var(--font-script)" }}
          >
            Blessings for {coupleTitle}
          </h2>
          <BotanicalVineDivider />
        </div>

        <div className="mt-5 flex gap-3.5 overflow-x-auto pb-2 snap-x snap-mandatory sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
          {blessings.slice(0, 6).map((note, idx) => (
            <motion.blockquote
              key={note.id}
              initial={
                !shouldAnimate
                  ? false
                  : level === "reduced"
                    ? { opacity: 0 }
                    : { opacity: 0, y: 14 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={shynViewportOnce}
              transition={{
                duration: level === "reduced" ? shynMotion.fast : 0.45,
                delay: level === "reduced" ? 0 : idx * 0.07,
                ease: shynEase,
              }}
              className="flex w-[76vw] max-w-[280px] shrink-0 snap-center flex-col justify-between rounded-2xl border border-[#E7D9C9] bg-[#FAF7F2] p-4 sm:w-auto sm:max-w-none"
            >
              <p
                className="text-sm italic leading-relaxed text-[#342522]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                &ldquo;{note.message}&rdquo;
              </p>
              <footer className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#682536]">
                — {note.guestName}
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
