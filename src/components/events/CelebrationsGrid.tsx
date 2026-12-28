"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import type { WeddingEvent } from "@/types/wedding";
import { formatTime12 } from "@/lib/utils/format-time";

function formatShortDate(dateStr: string, startTime: string, timezone: string): string {
  try {
    const dt = new Date(`${dateStr}T${startTime}:00`);
    const datePart = new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      timeZone: timezone || "Asia/Kolkata",
    }).format(dt);
    return `${datePart} • ${formatTime12(startTime)}`;
  } catch {
    return `${dateStr} • ${startTime}`;
  }
}

export function CelebrationsGrid({ events }: { events: WeddingEvent[] }) {
  const prefersReduced = useReducedMotion();

  if (events.length === 0) return null;

  return (
    <section
      id="celebrations"
      className="border-b border-[#E7D9C9]/70 bg-[#FFFDF9] py-8 sm:py-12"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#81746C]">
            Weekend At A Glance
          </p>
          <h2
            className="mt-1 text-4xl font-normal text-[#342522] sm:text-5xl"
            style={{ fontFamily: "var(--font-script)" }}
          >
            The Celebrations
          </h2>
        </div>

        {/* Compact horizontal swipe row on phones + balanced 5-col / 3-col strip on desktop */}
        <div className="mt-5 flex gap-2.5 overflow-x-auto pb-2 snap-x snap-mandatory sm:grid sm:grid-cols-3 sm:gap-3 sm:overflow-visible sm:pb-0 lg:grid-cols-5">
          {events.map((event, index) => (
            <motion.a
              key={event.id}
              href={`#${event.slug}`}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: index * 0.04 }}
              className="group flex w-[44vw] max-w-[170px] shrink-0 snap-center flex-col items-center rounded-2xl border border-[#E7D9C9]/80 bg-[#FAF7F2] p-2.5 text-center transition-colors hover:border-[#B4935A] sm:w-auto sm:max-w-none"
            >
              <div className="relative aspect-square w-full max-w-[110px] overflow-hidden">
                <Image
                  src={event.coverImageUrl || "/illustrations/wc-floral-chair.jpg"}
                  alt={event.coverImageAlt || event.title}
                  fill
                  sizes="140px"
                  className="object-contain shyn-wc-art transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h3
                className="mt-1.5 text-xl font-medium text-[#682536] leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {event.title}
              </h3>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-[#6E625B]">
                {formatShortDate(event.eventDate, event.startTime, event.timezone)}
              </p>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
