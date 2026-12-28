import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { canViewRsvps } from "@/lib/permissions/rbac";
import { getWeddingById, listRsvpsForWedding } from "@/lib/db/repository";

function csvCell(val: unknown): string {
  const s = String(val ?? "");
  // Guard against CSV spreadsheet formula injection
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const isAssignedClient = actor.clientWeddingIds.includes(id);
  if (!canViewRsvps(actor.staffRole, isAssignedClient)) {
    return NextResponse.json(
      { error: "Forbidden: RSVP export is restricted to Studio Admins, Owners, or the Couple." },
      { status: 403 }
    );
  }

  const wedding = await getWeddingById(id);
  if (!wedding) {
    return NextResponse.json({ error: "Wedding not found" }, { status: 404 });
  }

  const rsvps = await listRsvpsForWedding(id);
  const eventNames = new Map(wedding.events.map((e) => [e.id, e.title]));

  const header = [
    "Guest Name",
    "Attendance",
    "Guest Count",
    "Phone",
    "Email",
    "Events",
    "Message",
    "Submitted At",
  ].join(",");

  const rows = rsvps.map((r) =>
    [
      csvCell(r.guestName),
      csvCell(r.attendanceStatus.toUpperCase()),
      csvCell(r.guestCount),
      csvCell(r.phoneNormalised || ""),
      csvCell(r.emailNormalised || ""),
      csvCell(
        r.attendingEventIds.map((eid) => eventNames.get(eid) || eid).join("; ")
      ),
      csvCell(r.message || ""),
      csvCell(r.createdAt),
    ].join(",")
  );

  const csv = [header, ...rows].join("\r\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${wedding.slug}-rsvps.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
