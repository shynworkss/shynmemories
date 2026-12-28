"use client";

import { motion, useReducedMotion } from "motion/react";
import { MessageSquareHeart } from "lucide-react";
import { BotanicalVineDivider } from "./BotanicalSway";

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
  const prefersReduced = useReducedMotion();
  return (
    <section
      id="guest-notes"
      className="border-b border-[#E7D9C9]/70 bg-[#FFFDF9] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <p className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.24em] text-[#81746C]">
            <MessageSquareHeart className="h-3.5 w-3.5 text-[#B4935A]" aria-hidden="true" />
            Guest Wishes
          </p>
          <h2
            className="mt-1 text-4xl font-normal text-[#342522] sm:text-5xl"
            style={{ fontFamily: "var(--font-script)" }}
          >
            Notes for {coupleTitle}
          </h2>
          <BotanicalVineDivider />
        </div>

        {blessings.length > 0 ? (
          <div className="mt-5 flex gap-3.5 overflow-x-auto pb-2 snap-x snap-mandatory sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
            {blessings.slice(0, 6).map((note, idx) => (
              <motion.blockquote
                key={note.id}
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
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
        ) : (
          <p className="mt-5 rounded-2xl border border-dashed border-[#E7D9C9] bg-[#FAF7F2]/70 px-5 py-6 text-center text-sm italic text-[#6E625B]">
            Be the first to leave a wish for {coupleTitle}. You can add your note when you send your RSVP.
          </p>
        )}
      </div>
    </section>
  );
}
