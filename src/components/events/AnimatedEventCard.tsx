"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarPlus, Camera, MapPin } from "lucide-react";
import { motion } from "motion/react";
import type { EventType, WeddingEvent } from "@/types/wedding";
import { buildGoogleCalendarEventUrl } from "@/lib/calendar/google";
import { formatTime12 } from "@/lib/utils/format-time";
import { BotanicalBranch } from "@/components/invitation/BotanicalSway";
import { ImageReveal } from "@/components/invitation/animations/ImageReveal";
import { shynEase, shynMotion, shynViewportOnce } from "@/components/invitation/animations/motion-presets";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";

function formatUpperDate(dateStr: string): string {
  try {
    const dt = new Date(`${dateStr}T12:00:00Z`);
    return new Intl.DateTimeFormat("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    })
      .format(dt)
      .toUpperCase();
  } catch {
    return dateStr;
  }
}

const DRESS_CODE_SWATCHES: Record<EventType, readonly string[]> = {
  haldi: ["#F2B705", "#FFF5D6", "#E07A2E"],
  mehendi: ["#5E7354", "#98A889", "#F3E8D8"],
  sangeet: ["#682536", "#B4935A", "#2C2233"],
  muhurtham: ["#B4935A", "#7A1E24", "#FFF9F2"],
  wedding: ["#FAF7F2", "#682536", "#87927A"],
  reception: ["#2C2220", "#D8C49B", "#682536"],
  custom: ["#3B4A2F", "#D8C49B", "#682536"],
};

const EVENT_ORNAMENT_META: Record<
  EventType,
  { accentTint: string; dotColor: string; ringColor: string }
> = {
  haldi: {
    accentTint: "bg-[#FBF1D4]/60",
    dotColor: "#D49B2A",
    ringColor: "border-[#D49B2A]/40",
  },
  mehendi: {
    accentTint: "bg-[#ECF0E8]/60",
    dotColor: "#5E7354",
    ringColor: "border-[#5E7354]/40",
  },
  muhurtham: {
    accentTint: "bg-[#F7EAE7]/55",
    dotColor: "#9B2E36",
    ringColor: "border-[#B4935A]/50",
  },
  wedding: {
    accentTint: "bg-[#F7EAE7]/45",
    dotColor: "#682536",
    ringColor: "border-[#B4935A]/50",
  },
  reception: {
    accentTint: "bg-[#F7ECEB]/55",
    dotColor: "#B87B77",
    ringColor: "border-[#B87B77]/45",
  },
  sangeet: {
    accentTint: "bg-[#F8F0E7]/65",
    dotColor: "#682536",
    ringColor: "border-[#D8C49B]/60",
  },
  custom: {
    accentTint: "bg-[#FAF7F2]/70",
    dotColor: "#87927A",
    ringColor: "border-[#E7D9C9]",
  },
};

export function AnimatedEventCard({
  event,
  index,
  weddingSlug,
  coupleTitle,
  memoriesEnabled,
}: {
  event: WeddingEvent;
  index: number;
  weddingSlug: string;
  coupleTitle: string;
  memoriesEnabled: boolean;
}) {
  const { shouldAnimate, allowContinuous, level } = useShynMotionPreference();
  const isImageLeft = index % 2 === 0;
  const branchVariant =
    event.eventType === "haldi"
      ? "marigold"
      : event.eventType === "reception"
        ? "lavender"
        : "olive";

  const swatches = DRESS_CODE_SWATCHES[event.eventType] ?? DRESS_CODE_SWATCHES.custom;
  const ornament = EVENT_ORNAMENT_META[event.eventType] ?? EVENT_ORNAMENT_META.custom;
  const batchDelay = (index % 3) * 0.08;

  return (
    <article
      id={event.slug}
      className="relative py-4 first:pt-2 last:pb-2 sm:py-7"
    >
      <BotanicalBranch
        side={isImageLeft ? "right" : "left"}
        variant={branchVariant}
        className={`pointer-events-none absolute top-2 h-20 w-16 opacity-30 sm:h-28 sm:w-24 ${
          isImageLeft ? "-right-3" : "-left-3"
        }`}
      />

      <motion.div
        initial={
          !shouldAnimate
            ? false
            : level === "reduced"
              ? { opacity: 0 }
              : { opacity: 0, y: 24, scale: 0.98 }
        }
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={shynViewportOnce}
        transition={{
          duration: level === "reduced" ? shynMotion.fast : 0.56,
          delay: level === "reduced" ? 0 : batchDelay,
          ease: shynEase,
        }}
        whileTap={shouldAnimate ? { scale: 0.99 } : undefined}
        className="group relative rounded-3xl border border-[#E7D9C9]/80 bg-[#FFFDF9]/85 px-4 py-5 shadow-2xs transition-[transform,border-color,box-shadow] duration-300 sm:px-7 sm:py-6 md:hover:-translate-y-1 md:hover:border-[#B4935A] md:hover:shadow-[0_16px_32px_-16px_rgba(104,37,54,0.16)]"
      >
        {/* Subtle event-type dot positioned cleanly inside card corner away from title text */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-3.5 left-3.5 inline-flex h-5 w-5 items-center justify-center rounded-full border ${ornament.accentTint} ${ornament.ringColor}`}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: ornament.dotColor }}
          />
        </span>

        {/* Mobile: clean centered stacked card | Desktop: balanced alternating split */}
        <div className="flex flex-col items-center gap-3 text-center md:grid md:grid-cols-12 md:gap-8">
          <div
            className={`mx-auto w-full max-w-[145px] sm:max-w-[175px] md:col-span-5 md:max-w-[235px] ${
              isImageLeft ? "md:order-1" : "md:order-2"
            }`}
          >
            <ImageReveal delay={batchDelay * 0.45}>
              <div
                className={`overflow-hidden rounded-2xl ${
                  allowContinuous ? "shyn-bouquet-breathe" : ""
                }`}
              >
                <Image
                  src={event.coverImageUrl || "/illustrations/wc-floral-chair.jpg"}
                  alt={event.coverImageAlt || event.title}
                  width={520}
                  height={580}
                  className="h-auto w-full shyn-wc-art transition-transform duration-500 ease-out md:group-hover:scale-[1.05]"
                />
              </div>
            </ImageReveal>
          </div>

          <div
            className={`flex flex-col items-center text-center md:col-span-7 ${
              isImageLeft ? "md:order-2" : "md:order-1"
            }`}
          >
            <h3
              className="pt-0.5 text-3xl font-normal leading-[1.18] text-[#342522] transition-colors duration-300 md:group-hover:text-[#682536] sm:text-5xl"
              style={{ fontFamily: "var(--font-script)" }}
            >
              {event.title}
            </h3>

            {event.caption ? (
              <p
                className="mt-0.5 max-w-sm text-xs italic text-[#6E625B] sm:text-sm"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {event.caption}
              </p>
            ) : null}

            {/* Crisp Date & Time (no redundant place address or lengthy paragraph) */}
            <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#342522] sm:text-xs">
              {formatUpperDate(event.eventDate)} •{" "}
              <span className="tabular-nums text-[#682536]">
                {formatTime12(event.startTime)}
                {event.endTime ? ` – ${formatTime12(event.endTime)}` : ""}
              </span>
            </p>

            {/* Compact Attire Palette Strip */}
            {event.accentConfig.dressCode ? (
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#6E625B]">
                <span>{event.accentConfig.dressCode}</span>
                <span
                  className="inline-flex items-center gap-1"
                  aria-label="Suggested attire color palette"
                >
                  {swatches.map((swatch) => (
                    <span
                      key={swatch}
                      className="inline-block h-3 w-3 rounded-full ring-1 ring-[#342522]/20"
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                </span>
              </div>
            ) : null}

            {/* Balanced single-row action buttons */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <a
                href="#venue"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#342522]/25 px-4 py-1.5 text-xs font-medium text-[#342522] transition-colors hover:border-[#682536] hover:text-[#682536]"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Location</span>
              </a>
              <a
                href={buildGoogleCalendarEventUrl({
                  coupleTitle,
                  event,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#3B4A2F]/40 bg-[#3B4A2F]/5 px-4 py-1.5 text-xs font-medium text-[#3B4A2F] transition-colors hover:bg-[#3B4A2F] hover:text-[#FFFDF9]"
              >
                <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Google Calendar</span>
              </a>
              {memoriesEnabled && event.hasPublishedGallery ? (
                <Link
                  href={`/w/${weddingSlug}/memories/${event.slug}`}
                  className="group/btn inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#3B4A2F] px-4 py-1.5 text-xs font-medium text-[#FFFDF9] transition-colors hover:bg-[#2C3823]"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Photos</span>
                  <ArrowRight
                    className="h-3 w-3 transition-transform duration-200 md:group-hover/btn:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </motion.div>
    </article>
  );
}
