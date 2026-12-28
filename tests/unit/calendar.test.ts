import { describe, expect, it } from "vitest";
import { DEMO_WEDDING } from "@/lib/db/demo-data";
import {
  buildGoogleCalendarBundleUrl,
  buildGoogleCalendarEventUrl,
} from "@/lib/calendar/google";
import { buildEventsIcsContent } from "@/lib/calendar/ics";

describe("Calendar URLs & ICS generation", () => {
  it("builds valid Google Calendar URL for a single ceremony with timezone and venue", () => {
    const haldi = DEMO_WEDDING.events[0];
    const url = new URL(
      buildGoogleCalendarEventUrl({
        coupleTitle: DEMO_WEDDING.displayTitle,
        event: haldi,
        venue: DEMO_WEDDING.venues[1],
      })
    );
    expect(url.origin + url.pathname).toBe("https://calendar.google.com/calendar/render");
    expect(url.searchParams.get("action")).toBe("TEMPLATE");
    expect(url.searchParams.get("text")).toContain(haldi.title);
    expect(url.searchParams.get("ctz")).toBe("Asia/Kolkata");
    expect(url.searchParams.get("location")).toContain("Courtyard Lawns");
  });

  it("builds combined Google Calendar URL listing only selected events", () => {
    const selected = DEMO_WEDDING.events.slice(0, 2);
    const url = new URL(
      buildGoogleCalendarBundleUrl({
        coupleTitle: DEMO_WEDDING.displayTitle,
        events: selected,
      })
    );
    expect(url.searchParams.get("text")).toBe("Riya & Sanu — Wedding Celebrations");
    const details = url.searchParams.get("details") || "";
    expect(details).toContain(selected[0].title);
    expect(details).toContain(selected[1].title);
    expect(details).not.toContain(DEMO_WEDDING.events[4].title);
  });

  it("filters .ics output cleanly when subset of events is passed", () => {
    const venuesById = new Map(DEMO_WEDDING.venues.map((v) => [v.id, v]));
    const subset = [DEMO_WEDDING.events[0], DEMO_WEDDING.events[2]];
    const ics = buildEventsIcsContent({
      coupleTitle: DEMO_WEDDING.displayTitle,
      events: subset,
      venuesById,
      weddingSlug: DEMO_WEDDING.slug,
    });
    expect(ics.match(/BEGIN:VEVENT/g)?.length).toBe(2);
  });
});
