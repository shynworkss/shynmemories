import { CalendarPlus, Clock, MapPin } from "lucide-react";
import type { ScheduleItem } from "@/types/wedding";
import { WatercolorDivider } from "@/components/invitation/WatercolorDivider";

function formatDayHeading(iso: string, timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: timezone || "Asia/Kolkata",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

function formatTimeRange(startsAt: string, endsAt: string | null | undefined, timezone: string): string {
  try {
    const fmt = new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: timezone || "Asia/Kolkata",
    });
    const start = fmt.format(new Date(startsAt));
    const end = endsAt ? fmt.format(new Date(endsAt)) : null;
    return end ? `${start} – ${end}` : start;
  } catch {
    return startsAt;
  }
}

export function EventScheduleTimeline({
  scheduleItems,
  weddingSlug,
  timezone,
}: {
  scheduleItems: ScheduleItem[];
  weddingSlug: string;
  timezone: string;
}) {
  if (scheduleItems.length === 0) return null;

  // Group chronologically by formatted date in wedding timezone
  const groups = new Map<string, ScheduleItem[]>();
  for (const item of scheduleItems) {
    const dayKey = formatDayHeading(item.startsAt, item.timezone || timezone);
    const list = groups.get(dayKey) || [];
    list.push(item);
    groups.set(dayKey, list);
  }

  return (
    <section id="schedule" className="border-b border-[#E7D9C9]/70 bg-[#FFFDF9] py-10 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#81746C]">
            Order of Events ({timezone})
          </p>
          <h2
            className="mt-2 text-4xl font-medium text-[#682536] sm:text-5xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Event Schedule
          </h2>
          <WatercolorDivider />
          <a
            href={`/api/calendar/${weddingSlug}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D8C49B] bg-[#F8F0E7] px-5 py-2 text-sm font-medium text-[#682536] transition-colors hover:bg-[#EFE2D2]"
          >
            <CalendarPlus className="h-4 w-4 text-[#B4935A]" aria-hidden="true" />
            Add All Events to Calendar (.ics)
          </a>
        </div>

        <div className="mt-12 space-y-10">
          {Array.from(groups.entries()).map(([dayHeading, items]) => (
            <div key={dayHeading}>
              <h3
                className="border-b border-[#E7D9C9] pb-2 text-2xl font-medium text-[#682536]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {dayHeading}
              </h3>

              <ol className="mt-4 divide-y divide-[#E7D9C9]/70">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="grid gap-2 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                  >
                    <div className="sm:col-span-4">
                      <span className="inline-flex items-center gap-1.5 tabular-nums text-sm font-medium text-[#682536]">
                        <Clock className="h-3.5 w-3.5 text-[#B4935A]" aria-hidden="true" />
                        {formatTimeRange(item.startsAt, item.endsAt, item.timezone || timezone)}
                      </span>
                    </div>
                    <div className="sm:col-span-8">
                      <p className="text-base font-medium text-[#342522]">{item.title}</p>
                      {item.description ? (
                        <p className="mt-0.5 text-sm text-[#6E625B]">{item.description}</p>
                      ) : null}
                      {item.venueName ? (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#81746C]">
                          <MapPin className="h-3 w-3 text-[#B4935A]" aria-hidden="true" />
                          {item.venueName}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
