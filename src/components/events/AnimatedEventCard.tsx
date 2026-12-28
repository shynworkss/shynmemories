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
    accentTint: "bg-[#FBF1D4]/45",
    dotColor: "#D49B2A",
    ringColor: "border-[#D49B2A]/35",
  },
  mehendi: {
    accentTint: "bg-[#ECF0E8]/45",
    dotColor: "#5E7354",
    ringColor: "border-[#5E7354]/35",
  },
  muhurtham: {
    accentTint: "bg-[#F7EAE7]/40",
    dotColor: "#9B2E36",
    ringColor: "border-[#B4935A]/45",
  },
  wedding: {
    accentTint: "bg-[#F7EAE7]/35",
    dotColor: "#682536",
    ringColor: "border-[#B4935A]/45",
  },
  reception: {
    accentTint: "bg-[#F7ECEB]/40",
    dotColor: "#B87B77",
    ringColor: "border-[#B87B77]/35",
  },
  sangeet: {
    accentTint: "bg-[#F8F0E7]/50",
    dotColor: "#682536",
    ringColor: "border-[#D8C49B]/55",
  },
  custom: {
    accentTint: "bg-[#FAF7F2]/60",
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
  const batchDelay = (index % 3) * 0.09;

  return (
    <article
      id={event.slug}
      className="relative py-6 first:pt-2 last:pb-2 sm:py-9"
    >
      <BotanicalBranch
        side={isImageLeft ? "right" : "left"}
        variant={branchVariant}
        className={`pointer-events-none absolute top-3 h-20 w-16 opacity-35 sm:h-28 sm:w-24 ${
          isImageLeft ? "-right-3" : "-left-3"
        }`}
      />

      <motion.div
        initial={
          !shouldAnimate
            ? false
            : level === "reduced"
              ? { opacity: 0 }
              : { opacity: 0, y: 26, scale: 0.98 }
        }
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={shynViewportOnce}
        transition={{
          duration: level === "reduced" ? shynMotion.fast : 0.6,
          delay: level === "reduced" ? 0 : batchDelay,
          ease: shynEase,
        }}
        whileTap={shouldAnimate ? { scale: 0.99 } : undefined}
        className="group relative rounded-3xl border border-[#E7D9C9]/75 bg-[#FFFDF9]/80 p-4 shadow-2xs transition-[transform,border-color,box-shadow] duration-300 sm:p-6 md:hover:-translate-y-1 md:hover:border-[#B4935A] md:hover:shadow-[0_16px_32px_-16px_rgba(104,37,54,0.16)]"
      >
        {/* Subtle event-type watercolor corner ornament */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-3 right-3 inline-flex h-6 w-6 items-center justify-center rounded-full border ${ornament.accentTint} ${ornament.ringColor}`}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: ornament.dotColor }}
          />
        </span>

        <div className="grid grid-cols-12 items-center gap-3 sm:gap-8">
          <div
            className={`col-span-5 mx-auto w-full max-w-[155px] sm:max-w-[260px] ${
              isImageLeft ? "order-1" : "order-2"
            }`}
          >
            <ImageReveal delay={batchDelay * 0.5}>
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
            className={`col-span-7 text-center ${
              isImageLeft ? "order-2" : "order-1"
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
                className="mt-0.5 text-xs italic text-[#6E625B] sm:text-sm"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {event.caption}
              </p>
            ) : null}

            <div className="mt-2 space-y-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#342522] sm:mt-3 sm:text-xs">
              <p>
                {formatUpperDate(event.eventDate)} •{" "}
                <span className="tabular-nums">
                  {formatTime12(event.startTime)}
                  {event.endTime ? ` – ${formatTime12(event.endTime)}` : ""}
                </span>
              </p>
              {event.venue ? (
                <p className="text-[#6E625B]">{event.venue.name}</p>
              ) : null}
              {event.accentConfig.dressCode ? (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <p className="text-[#682536]">
                    DRESS CODE: {event.accentConfig.dressCode}
                  </p>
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
            </div>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-[#6E625B] sm:text-sm">
              {event.description}
            </p>

            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 sm:mt-4">
              <a
                href="#venue"
                className="group/btn inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[#342522]/25 px-3.5 py-1.5 text-[11px] font-medium text-[#342522] transition-colors hover:border-[#682536] hover:text-[#682536]"
              >
                <MapPin className="h-3 w-3" aria-hidden="true" />
                <span>Location</span>
              </a>
              <a
                href={buildGoogleCalendarEventUrl({
                  coupleTitle,
                  event,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="group/btn inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[#3B4A2F]/40 bg-[#3B4A2F]/5 px-3.5 py-1.5 text-[11px] font-medium text-[#3B4A2F] transition-colors hover:bg-[#3B4A2F] hover:text-[#FFFDF9]"
              >
                <CalendarPlus className="h-3 w-3" aria-hidden="true" />
                <span>Google Calendar</span>
              </a>
              {memoriesEnabled && event.hasPublishedGallery ? (
                <Link
                  href={`/w/${weddingSlug}/memories/${event.slug}`}
                  className="group/btn inline-flex min-h-[40px] items-center gap-1 rounded-full bg-[#3B4A2F] px-3.5 py-1.5 text-[11px] font-medium text-[#FFFDF9] transition-colors hover:bg-[#2C3823]"
                >
                  <Camera className="h-3 w-3" aria-hidden="true" />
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
