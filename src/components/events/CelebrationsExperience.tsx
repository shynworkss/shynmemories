"use client";

import Image from "next/image";
import Link from "next/link";
import { CalendarPlus, MapPin, Camera } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ScheduleItem, WeddingEvent } from "@/types/wedding";
import { buildGoogleCalendarBundleUrl, buildGoogleCalendarEventUrl } from "@/lib/calendar/google";
import { formatTime12 } from "@/lib/utils/format-time";
import { BotanicalBranch, BotanicalVineDivider } from "@/components/invitation/BotanicalSway";

function formatShortDay(dateStr: string): string {
  try {
    const dt = new Date(`${dateStr}T12:00:00Z`);
    return new Intl.DateTimeFormat("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }).format(dt);
  } catch {
    return dateStr;
  }
}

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

/**
 * Unified, zero-repetition Celebrations + Chronological Schedule component.
 * Replaces separate redundant Overview Grid + Stacked Sections + Repeated Schedule list
 * with one compact weekend timeline bar + alternating scroll-animated event vignettes.
 */
export function CelebrationsExperience({
  events,
  scheduleItems,
  weddingSlug,
  memoriesEnabled,
  timezone,
}: {
  events: WeddingEvent[];
  scheduleItems: ScheduleItem[];
  weddingSlug: string;
  memoriesEnabled: boolean;
  timezone: string;
}) {
  const prefersReduced = useReducedMotion();

  if (events.length === 0) return null;

  const sortedEvents = [...events].sort((a, b) =>
    `${a.eventDate}T${a.startTime}`.localeCompare(`${b.eventDate}T${b.startTime}`)
  );

  const bundleGoogleCalUrl = buildGoogleCalendarBundleUrl({
    coupleTitle: weddingSlug
      .split("-")
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(" & "),
    events: sortedEvents,
  });

  // Group events chronologically by date for the compact Schedule Jump Bar (#schedule)
  const dayGroups = new Map<string, WeddingEvent[]>();
  for (const ev of sortedEvents) {
    const label = formatShortDay(ev.eventDate);
    const list = dayGroups.get(label) || [];
    list.push(ev);
    dayGroups.set(label, list);
  }

  return (
    <section
      id="celebrations"
      className="relative overflow-hidden border-b border-[#E7D9C9]/70 bg-[#FAF7F2] py-9 sm:py-14"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Unified Celebrations & Schedule Header */}
        <div id="schedule" className="text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#81746C]">
            Weekend Itinerary{timezone === "Asia/Kolkata" ? " • IST" : ` • ${timezone}`}
          </p>
          <h2
            className="mt-1 pt-1 text-4xl font-normal leading-[1.18] text-[#342522] sm:text-5xl"
            style={{ fontFamily: "var(--font-script)" }}
          >
            The Celebrations
          </h2>

          <BotanicalVineDivider />

          {/* Clean responsive itinerary table — zero dangling bullet wraps */}
          <div className="mx-auto mt-4 max-w-xl divide-y divide-[#E7D9C9]/80 rounded-2xl border border-[#E7D9C9] bg-[#FFFDF9]/80 px-4 py-1 text-left shadow-2xs sm:px-6">
            {Array.from(dayGroups.entries()).map(([dayLabel, dayEvents]) => (
              <div
                key={dayLabel}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#682536]">
                  {dayLabel}
                </span>
                <div className="grid grid-cols-1 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:justify-end sm:gap-x-4 sm:gap-y-1">
                  {dayEvents.map((ev) => (
                    <a
                      key={ev.id}
                      href={`#${ev.slug}`}
                      className="flex items-baseline justify-between gap-3 rounded-lg bg-[#FAF7F2]/75 px-2.5 py-1.5 text-xs font-medium text-[#342522] transition-colors hover:bg-[#FAF7F2] hover:text-[#682536] sm:inline-flex sm:justify-start sm:gap-1.5 sm:bg-transparent sm:p-0 sm:underline sm:decoration-[#D8C49B] sm:underline-offset-4 sm:hover:bg-transparent sm:hover:decoration-[#682536]"
                    >
                      <span>
                        {ev.title
                          .replace(" Ceremony", "")
                          .replace(" Afternoon", "")
                          .replace("Evening ", "")}
                      </span>
                      <span className="tabular-nums text-[10px] font-normal text-[#6E625B]">
                        {formatTime12(ev.startTime)}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {scheduleItems.length > 0 ? (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <a
                href={bundleGoogleCalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#3B4A2F] px-4 py-1.5 text-xs font-medium text-[#FFFDF9] shadow-2xs transition-colors hover:bg-[#2C3823]"
              >
                <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                Add to Google Calendar
              </a>
              <a
                href={`/api/calendar/${weddingSlug}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#D8C49B] bg-[#FFFDF9] px-4 py-1.5 text-xs font-medium text-[#342522] transition-colors hover:border-[#682536] hover:text-[#682536]"
              >
                Download .ics
              </a>
            </div>
          ) : null}
        </div>

        {/* Single authoritative alternating showcase for each celebration */}
        <div className="mt-8 divide-y divide-[#E7D9C9]/70">
          {events.map((event, index) => {
            const isImageLeft = index % 2 === 0;
            const branchVariant =
              event.eventType === "haldi"
                ? "marigold"
                : event.eventType === "reception"
                  ? "lavender"
                  : "olive";

            return (
              <article
                key={event.id}
                id={event.slug}
                className="relative py-7 first:pt-2 last:pb-2 sm:py-10"
              >
                <BotanicalBranch
                  side={isImageLeft ? "right" : "left"}
                  variant={branchVariant}
                  className={`absolute top-3 h-20 w-16 opacity-35 sm:h-28 sm:w-24 ${
                    isImageLeft ? "-right-3" : "-left-3"
                  }`}
                />

                <motion.div
                  initial={
                    prefersReduced
                      ? false
                      : { opacity: 0, x: isImageLeft ? -14 : 14, y: 10 }
                  }
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="grid grid-cols-12 items-center gap-3 sm:gap-8"
                >
                  <motion.div
                    initial={prefersReduced ? false : { scale: 0.94 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                    className={`col-span-5 mx-auto w-full max-w-[155px] sm:max-w-[260px] ${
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
                  </motion.div>

                  <div
                    className={`col-span-7 text-center ${
                      isImageLeft ? "order-2" : "order-1"
                    }`}
                  >
                    <h3
                      className="pt-0.5 text-3xl font-normal leading-[1.18] text-[#342522] sm:text-5xl"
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
                            {(
                              {
                                haldi: ["#F2B705", "#FFF5D6", "#E07A2E"],
                                mehendi: ["#5E7354", "#98A889", "#F3E8D8"],
                                sangeet: ["#682536", "#B4935A", "#2C2233"],
                                muhurtham: ["#B4935A", "#7A1E24", "#FFF9F2"],
                                wedding: ["#FAF7F2", "#682536", "#87927A"],
                                reception: ["#2C2220", "#D8C49B", "#682536"],
                                custom: ["#3B4A2F", "#D8C49B", "#682536"],
                              }[event.eventType] || ["#3B4A2F", "#D8C49B", "#682536"]
                            ).map((swatch) => (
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

                    <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:mt-4 sm:gap-2">
                      <a
                        href="#venue"
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#342522]/30 px-3 py-1 text-[11px] font-medium text-[#342522] hover:border-[#682536] hover:text-[#682536]"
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
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#3B4A2F]/40 bg-[#3B4A2F]/5 px-3 py-1 text-[11px] font-medium text-[#3B4A2F] hover:bg-[#3B4A2F] hover:text-[#FFFDF9]"
                      >
                        <CalendarPlus className="h-3 w-3" aria-hidden="true" />
                        Google Cal
                      </a>
                      <a
                        href={`/api/calendar/${weddingSlug}?eventId=${encodeURIComponent(event.id)}`}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#342522]/25 px-3 py-1 text-[11px] font-medium text-[#6E625B] hover:border-[#682536] hover:text-[#682536]"
                      >
                        .ics
                      </a>
                      {memoriesEnabled && event.hasPublishedGallery ? (
                        <Link
                          href={`/w/${weddingSlug}/memories/${event.slug}`}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-[#3B4A2F] px-3 py-1 text-[11px] font-medium text-[#FFFDF9] hover:bg-[#2C3823]"
                        >
                          <Camera className="h-3 w-3" aria-hidden="true" />
                          Photos
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </motion.div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
