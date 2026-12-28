import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { getWeddingById } from "@/lib/db/repository";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { sendTransactionalEmail } from "@/lib/email/mailer";
import { DEMO_ORG_ID } from "@/lib/db/demo-data";

const requestSchema = z.object({
  requestType: z.enum(["invitation_edit", "album_prints", "hosting_renewal", "archive_export"]),
  notes: z.string().trim().min(5, "Please describe what you would like SHYN to help with.").max(1000),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!actor.clientWeddingIds.includes(id)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const wedding = await getWeddingById(id);
  if (!wedding) {
    return NextResponse.json({ ok: false, error: "Wedding not found" }, { status: 404 });
  }

  const parsed = requestSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid request details." },
      { status: 400 }
    );
  }

  if (isSupabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    await admin?.from("audit_logs").insert({
      organisation_id: DEMO_ORG_ID,
      wedding_id: id,
      actor_user_id: actor.userId,
      action: `client.request_${parsed.data.requestType}`,
      entity_type: "wedding",
      entity_id: id,
      metadata: { notes: parsed.data.notes },
    });
  }

  const studioEmail = process.env.EMAIL_FROM?.trim();
  let emailSent = false;
  if (studioEmail) {
    const res = await sendTransactionalEmail({
      to: studioEmail,
      subject: `Couple Request (${parsed.data.requestType}) — ${wedding.displayTitle}`,
      html: `<p><strong>${wedding.displayTitle}</strong> submitted a ${parsed.data.requestType} request:</p><p>${parsed.data.notes}</p>`,
    });
    emailSent = res.sent;
  }

  return NextResponse.json({
    ok: true,
    emailSent,
    message: emailSent
      ? "Your request has been saved and emailed to your SHYN Bengaluru producer."
      : "Your request has been recorded for your SHYN Bengaluru producer.",
  });
}
