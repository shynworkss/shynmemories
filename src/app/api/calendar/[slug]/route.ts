import { NextRequest, NextResponse } from "next/server";
import { getPublicWeddingBySlug } from "@/lib/db/repository";
import { buildEventsIcsContent } from "@/lib/calendar/ics";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const wedding = await getPublicWeddingBySlug(slug);
  if (!wedding) {
    return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
  }

  const eventId = req.nextUrl.searchParams.get("eventId");
  const events = eventId
    ? wedding.events.filter((e) => e.id === eventId)
    : wedding.events;

  if (events.length === 0) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const venuesById = new Map(wedding.venues.map((v) => [v.id, v]));
  const ics = buildEventsIcsContent({
    coupleTitle: wedding.displayTitle,
    events,
    venuesById,
    weddingSlug: wedding.slug,
  });

  const filename = eventId
    ? `${wedding.slug}-${events[0].slug}.ics`
    : `${wedding.slug}-wedding.ics`;

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
