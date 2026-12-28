import type { VenueRecord, WeddingEvent } from "@/types/wedding";
import { formatVenueFullAddress } from "@/lib/maps/directions";
import { formatTime12 } from "@/lib/utils/format-time";

export function toGoogleCalWallTime(dateStr: string, timeStr: string): string {
  const [y, m, d] = dateStr.split("-");
  const [hh, mm] = timeStr.split(":");
  return `${y}${m}${d}T${hh.padStart(2, "0")}${mm.padStart(2, "0")}00`;
}

export function addHoursWallTime(dateStr: string, startTime: string, hoursToAdd = 3): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = startTime.split(":").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, hh + hoursToAdd, mm));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}00`;
}

function resolveVenueLocation(
  event: WeddingEvent,
  venuesById?: Map<string, VenueRecord>
): string {
  const venue =
    event.venue ?? (event.venueId && venuesById ? venuesById.get(event.venueId) : undefined);
  return venue ? `${venue.name}, ${formatVenueFullAddress(venue)}` : "Venue TBA";
}

export function buildGoogleCalendarEventUrl(opts: {
  coupleTitle: string;
  event: WeddingEvent;
  venue?: VenueRecord | null;
}): string {
  const { coupleTitle, event } = opts;
  const venue = opts.venue ?? event.venue ?? null;
  const start = toGoogleCalWallTime(event.eventDate, event.startTime);

  let end: string;
  if (event.endTime) {
    const endCandidate = toGoogleCalWallTime(event.eventDate, event.endTime);
    end =
      endCandidate > start
        ? endCandidate
        : addHoursWallTime(event.eventDate, event.startTime, 4);
  } else {
    end = addHoursWallTime(event.eventDate, event.startTime, 3);
  }

  const location = venue ? `${venue.name}, ${formatVenueFullAddress(venue)}` : "Venue TBA";
  const detailsParts = [
    event.caption || null,
    event.description || null,
    event.accentConfig.dressCode ? `Dress Code: ${event.accentConfig.dressCode}` : null,
  ].filter(Boolean);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${coupleTitle} — ${event.title}`,
    dates: `${start}/${end}`,
    ctz: event.timezone || "Asia/Kolkata",
    details: detailsParts.join("\n\n"),
    location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildGoogleCalendarBundleUrl(opts: {
  coupleTitle: string;
  events: WeddingEvent[];
  venuesById?: Map<string, VenueRecord>;
}): string {
  const sorted = [...opts.events].sort((a, b) =>
    `${a.eventDate}T${a.startTime}`.localeCompare(`${b.eventDate}T${b.startTime}`)
  );

  if (sorted.length === 0) return "https://calendar.google.com/calendar/render";
  if (sorted.length === 1) {
    const ev = sorted[0];
    const venue =
      ev.venue ?? (ev.venueId && opts.venuesById ? opts.venuesById.get(ev.venueId) : null);
    return buildGoogleCalendarEventUrl({
      coupleTitle: opts.coupleTitle,
      event: ev,
      venue,
    });
  }

  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const start = toGoogleCalWallTime(first.eventDate, first.startTime);
  const end = last.endTime
    ? toGoogleCalWallTime(last.eventDate, last.endTime)
    : addHoursWallTime(last.eventDate, last.startTime, 3);

  const itineraryLines = sorted.map((ev) => {
    const loc = resolveVenueLocation(ev, opts.venuesById);
    return `• ${ev.title} (${ev.eventDate} at ${formatTime12(ev.startTime)}) — ${loc}`;
  });

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${opts.coupleTitle} — Wedding Celebrations`,
    dates: `${start}/${end > start ? end : addHoursWallTime(last.eventDate, last.startTime, 4)}`,
    ctz: first.timezone || "Asia/Kolkata",
    details: `Celebration Schedule:\n${itineraryLines.join("\n")}`,
    location: resolveVenueLocation(first, opts.venuesById),
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
