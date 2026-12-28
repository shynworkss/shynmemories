import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { canEditWeddingContent, canManageDownloadPermissions } from "@/lib/permissions/rbac";
import { getWeddingById, updateWeddingSettings } from "@/lib/db/repository";

const patchSchema = z.object({
  status: z.enum(["draft", "published", "archived"]).optional(),
  publicEnabled: z.boolean().optional(),
  memoriesEnabled: z.boolean().optional(),
  accessMode: z
    .enum(["passcode", "couple_only", "invite_token", "public_selected"])
    .optional(),
  downloadPolicy: z
    .enum(["disabled", "web_only", "high_res", "selected_videos", "all_originals"])
    .optional(),
  noIndex: z.boolean().optional(),
  themeKey: z
    .enum([
      "watercolor_invitation",
      "minimal_editorial",
      "botanical_garden",
      "dark_cinematic",
      "traditional_heritage",
    ])
    .optional(),
  passcode: z.string().trim().min(4).max(64).optional(),
  revokePasscode: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getAuthenticatedActor();
  if (!actor || !canEditWeddingContent(actor.staffRole)) {
    return NextResponse.json(
      { ok: false, error: "Forbidden: Studio Admin or Platform Owner role required." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const wedding = await getWeddingById(id);
  if (!wedding) {
    return NextResponse.json({ ok: false, error: "Wedding not found" }, { status: 404 });
  }

  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid settings payload." },
      { status: 400 }
    );
  }

  if (
    parsed.data.downloadPolicy !== undefined &&
    !canManageDownloadPermissions(actor.staffRole)
  ) {
    return NextResponse.json(
      { ok: false, error: "Forbidden: insufficient role to change download permissions." },
      { status: 403 }
    );
  }

  // Publish checklist gate: require couple names, wedding date, and at least one venue
  if (parsed.data.status === "published" || parsed.data.publicEnabled === true) {
    if (!wedding.coupleNameOne || !wedding.coupleNameTwo || wedding.venues.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Publish checklist failed: couple names, wedding date, and at least one venue are required before publishing.",
        },
        { status: 400 }
      );
    }
  }

  const updated = await updateWeddingSettings({
    weddingId: id,
    patch: parsed.data,
    actorUserId: actor.userId,
    actorName: actor.fullName,
  });

  return NextResponse.json({ ok: true, wedding: updated });
}
