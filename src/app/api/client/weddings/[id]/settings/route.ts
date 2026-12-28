import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { getWeddingById, updateWeddingSettings } from "@/lib/db/repository";

const clientSettingsSchema = z.object({
  accessMode: z.enum(["passcode", "couple_only", "public_selected"]).optional(),
  downloadPolicy: z
    .enum(["disabled", "web_only", "high_res", "selected_videos"])
    .optional(),
  noIndex: z.boolean().optional(),
  passcode: z.string().trim().min(4).max(64).optional(),
  revokePasscode: z.boolean().optional(),
});

/**
 * Couple/Client-safe settings endpoint.
 * Strictly checks actor.clientWeddingIds and ONLY permits privacy, passcode, and download settings —
 * never allowing clients to alter staff roles, billing records, or another couple's wedding.
 */
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!actor.clientWeddingIds.includes(id)) {
    return NextResponse.json(
      { ok: false, error: "Forbidden: You can only update your own wedding settings." },
      { status: 403 }
    );
  }

  const wedding = await getWeddingById(id);
  if (!wedding) {
    return NextResponse.json({ ok: false, error: "Wedding not found" }, { status: 404 });
  }

  const parsed = clientSettingsSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid settings." },
      { status: 400 }
    );
  }

  const updated = await updateWeddingSettings({
    weddingId: id,
    patch: parsed.data,
    actorUserId: actor.userId,
    actorName: actor.fullName,
  });

  return NextResponse.json({ ok: true, wedding: updated });
}
