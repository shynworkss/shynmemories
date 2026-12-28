import type { VenueRecord, WeddingEvent } from "@/types/wedding";
import { formatVenueFullAddress } from "@/lib/maps/directions";

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function toIcsUtcStamp(isoOrDate: Date): string {
  return isoOrDate
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

function localWallTimeToIcs(dateStr: string, timeStr: string): string {
  const [y, m, d] = dateStr.split("-");
  const [hh, mm] = timeStr.split(":");
  return `${y}${m}${d}T${hh.padStart(2, "0")}${mm.padStart(2, "0")}00`;
}

function addDefaultDuration(dateStr: string, startTime: string, hoursToAdd = 3): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = startTime.split(":").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, hh + hoursToAdd, mm));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}00`;
}

export function buildEventsIcsContent(opts: {
  coupleTitle: string;
  events: WeddingEvent[];
  venuesById: Map<string, VenueRecord>;
  weddingSlug: string;
}): string {
  const nowStamp = toIcsUtcStamp(new Date());
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SHYN Memories//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeIcsText(`${opts.coupleTitle} Wedding`)}`,
  ];

  for (const ev of opts.events) {
    const venue = ev.venue ?? (ev.venueId ? opts.venuesById.get(ev.venueId) : undefined);
    const location = venue
      ? `${venue.name}, ${formatVenueFullAddress(venue)}`
      : "Venue TBA";
    const dtStart = localWallTimeToIcs(ev.eventDate, ev.startTime);
    const dtEnd = ev.endTime
      ? localWallTimeToIcs(ev.eventDate, ev.endTime)
      : addDefaultDuration(ev.eventDate, ev.startTime, 3);
    const tz = ev.timezone || "Asia/Kolkata";

    lines.push(
      "BEGIN:VEVENT",
      `UID:${ev.id}@shyn.memories.${opts.weddingSlug}`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;TZID=${tz}:${dtStart}`,
      `DTEND;TZID=${tz}:${dtEnd}`,
      `SUMMARY:${escapeIcsText(`${opts.coupleTitle} — ${ev.title}`)}`,
      `DESCRIPTION:${escapeIcsText(ev.caption || ev.description || "")}`,
      `LOCATION:${escapeIcsText(location)}`,
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
