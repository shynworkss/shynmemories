"use client";

import { CalendarPlus } from "lucide-react";
import type { ScheduleItem, WeddingEvent } from "@/types/wedding";
import { buildGoogleCalendarBundleUrl } from "@/lib/calendar/google";
import { formatTime12 } from "@/lib/utils/format-time";
import { BotanicalVineDivider } from "@/components/invitation/BotanicalSway";
import { RestingButterfly, RestingLeaf } from "@/components/invitation/GardenAtmosphere";
import { SectionReveal } from "@/components/invitation/animations/SectionReveal";
import { StaggerGroup, StaggerItem } from "@/components/invitation/animations/StaggerGroup";
import { AnimatedEventCard } from "./AnimatedEventCard";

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

/**
 * Unified Celebrations + Chronological Schedule component powered by AnimatedEventCard.
 * Zero duplicate event lists; coordinated schedule + staggered card entrances.
 */
export function CelebrationsExperience({
  events,
  scheduleItems,
  weddingSlug,
  timezone,
}: {
  events: WeddingEvent[];
  scheduleItems: ScheduleItem[];
  weddingSlug: string;
  timezone: string;
}) {
  if (events.length === 0) return null;

  const sortedEvents = [...events].sort((a, b) =>
    `${a.eventDate}T${a.startTime}`.localeCompare(`${b.eventDate}T${b.startTime}`)
  );

  const coupleTitle = weddingSlug
    .split("-")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" & ");

  const bundleGoogleCalUrl = buildGoogleCalendarBundleUrl({
    coupleTitle,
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
      className="relative overflow-hidden border-b border-[#E7D9C9]/70 bg-transparent py-9 sm:py-14"
    >
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6">
        {/* Unified Celebrations & Schedule Header */}
        <SectionReveal className="text-center">
          <div id="schedule">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#81746C]">
              Weekend Itinerary{timezone === "Asia/Kolkata" ? " • IST" : ` • ${timezone}`}
            </p>
            <h2
              className="mt-1 pt-1 text-4xl font-normal leading-[1.18] text-[#342522] sm:text-5xl"
              style={{ fontFamily: "var(--font-script)" }}
            >
              <span className="relative inline-block">
                The Celebrations
                <RestingButterfly
                  tone="wine"
                  size="sm"
                  className="-top-3 -right-7 rotate-12"
                />
              </span>
            </h2>

            <BotanicalVineDivider />

            {/* Clean responsive itinerary table with staggered day reveals */}
            <StaggerGroup
              stagger={0.08}
              className="relative mx-auto mt-4 max-w-xl divide-y divide-[#E7D9C9]/80 rounded-2xl border border-[#E7D9C9] bg-[#FFFDF9] px-4 py-1 text-left shadow-2xs sm:px-6"
            >
              <RestingLeaf
                size="sm"
                className="-top-3 -left-2 -rotate-12"
              />
              {Array.from(dayGroups.entries()).map(([dayLabel, dayEvents]) => (
                <StaggerItem key={dayLabel}>
                  <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-baseline sm:justify-between">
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
                </StaggerItem>
              ))}
            </StaggerGroup>

            {scheduleItems.length > 0 ? (
              <div className="mt-4 flex justify-center">
                <a
                  href={bundleGoogleCalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#3B4A2F] px-5 py-2 text-xs font-medium text-[#FFFDF9] shadow-2xs transition-colors hover:bg-[#2C3823]"
                >
                  <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add to Google Calendar
                </a>
              </div>
            ) : null}
          </div>
        </SectionReveal>

        {/* Single authoritative alternating showcase powered by AnimatedEventCard */}
        <div className="mt-8 divide-y divide-[#E7D9C9]/70">
          {sortedEvents.map((event, index) => (
            <AnimatedEventCard
              key={event.id}
              event={event}
              index={index}
              coupleTitle={coupleTitle}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
