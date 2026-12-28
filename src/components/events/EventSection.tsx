"use client";

import Image from "next/image";
import Link from "next/link";
import { CalendarPlus, MapPin, Camera } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { WeddingEvent } from "@/types/wedding";
import { buildGoogleCalendarEventUrl } from "@/lib/calendar/google";
import { formatTime12 } from "@/lib/utils/format-time";
import { BotanicalBranch } from "@/components/invitation/BotanicalSway";

function formatEventUpperDate(dateStr: string): string {
  try {
    const dt = new Date(`${dateStr}T12:00:00Z`);
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    })
      .format(dt)
      .toUpperCase();
  } catch {
    return dateStr;
  }
}

export function EventSection({
  event,
  weddingSlug,
  memoriesEnabled,
  index,
}: {
  event: WeddingEvent;
  weddingSlug: string;
  memoriesEnabled: boolean;
  index: number;
}) {
  const prefersReduced = useReducedMotion();
  const isImageLeft = index % 2 === 0;
  const branchVariant =
    event.eventType === "haldi"
      ? "marigold"
      : event.eventType === "reception"
        ? "lavender"
        : "olive";

  return (
    <section
      id={event.slug}
      className="relative overflow-hidden border-b border-[#E7D9C9]/70 bg-[#FAF7F2] py-8 sm:py-12"
    >
      <BotanicalBranch
        side={isImageLeft ? "right" : "left"}
        variant={branchVariant}
        className={`absolute top-2 h-24 w-20 opacity-45 sm:h-32 sm:w-28 ${
          isImageLeft ? "-right-4" : "-left-4"
        }`}
      />

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="mx-auto max-w-4xl px-4 sm:px-6"
      >
        {/* Compact side-by-side layout EVEN ON MOBILE so guests see artwork + details together with minimal scroll */}
        <div className="grid grid-cols-12 items-center gap-3 sm:gap-8">
          <div
            className={`col-span-5 mx-auto w-full max-w-[165px] sm:col-span-5 sm:max-w-[280px] ${
              isImageLeft ? "order-1" : "order-2"
            } ${!prefersReduced ? "shyn-bouquet-breathe" : ""}`}
          >
            <Image
              src={event.coverImageUrl || "/illustrations/wc-floral-chair.jpg"}
              alt={event.coverImageAlt || event.title}
              width={520}
              height={580}
              className="h-auto w-full shyn-wc-art"
            />
          </div>

          <div
            className={`col-span-7 text-center sm:col-span-7 ${
              isImageLeft ? "order-2" : "order-1"
            }`}
          >
            <h2
              className="text-3xl font-normal leading-tight text-[#342522] sm:text-5xl"
              style={{ fontFamily: "var(--font-script)" }}
            >
              {event.title}
            </h2>

            {event.caption ? (
              <p
                className="mt-0.5 text-xs italic text-[#6E625B] sm:text-sm"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {event.caption}
              </p>
            ) : null}

            <div className="mt-2.5 space-y-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#342522] sm:mt-3 sm:text-xs">
              <p>
                {formatEventUpperDate(event.eventDate)} •{" "}
                <span className="tabular-nums">
                  {formatTime12(event.startTime)}
                  {event.endTime ? ` – ${formatTime12(event.endTime)}` : ""}
                </span>
              </p>
              {event.venue ? (
                <p className="text-[#6E625B]">{event.venue.name}</p>
              ) : null}
              {event.accentConfig.dressCode ? (
                <p className="pt-0.5 text-[#682536]">
                  DRESS CODE: {event.accentConfig.dressCode}
                </p>
              ) : null}
            </div>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-[#6E625B] sm:mt-3 sm:text-sm">
              {event.description}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:mt-5 sm:gap-2">
              <a
                href="#venue"
                className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#342522]/30 px-3 py-1 text-[11px] font-medium text-[#342522] hover:border-[#682536] hover:text-[#682536] sm:min-h-[40px] sm:px-4 sm:text-xs"
              >
                <MapPin className="h-3 w-3" aria-hidden="true" />
                Location
              </a>
              <a
                href={buildGoogleCalendarEventUrl({
                  coupleTitle: weddingSlug
                    .split("-")
                    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
                    .join(" & "),
                  event,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#3B4A2F]/40 px-3 py-1 text-[11px] font-medium text-[#3B4A2F] hover:bg-[#3B4A2F] hover:text-[#FFFDF9] sm:min-h-[40px] sm:px-4 sm:text-xs"
              >
                <CalendarPlus className="h-3 w-3" aria-hidden="true" />
                Google Calendar
              </a>
              {memoriesEnabled && event.hasPublishedGallery ? (
                <Link
                  href={`/w/${weddingSlug}/memories/${event.slug}`}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#3B4A2F] px-3 py-1 text-[11px] font-medium text-[#FFFDF9] hover:bg-[#2C3823] sm:min-h-[40px] sm:px-4 sm:text-xs"
                >
                  <Camera className="h-3 w-3" aria-hidden="true" />
                  Photos
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
