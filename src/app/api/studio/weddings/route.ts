import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedActor } from "@/lib/auth/session";
import { createWeddingSchema } from "@/lib/validation/schemas";
import { canCreateWedding } from "@/lib/permissions/rbac";
import { createWeddingProject } from "@/lib/db/repository";

export async function POST(req: NextRequest) {
  const actor = await getAuthenticatedActor();
  if (!actor || !canCreateWedding(actor.staffRole)) {
    return NextResponse.json(
      { ok: false, error: "Forbidden: Studio Admin or Platform Owner role required." },
      { status: 403 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const parsed = createWeddingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Invalid wedding details." },
      { status: 400 }
    );
  }

  const result = await createWeddingProject({
    ...parsed.data,
    organisationId: actor.organisationId || undefined,
    actorUserId: actor.userId,
    actorName: actor.fullName,
  });

  if (result.error) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 409 });
  }

  return NextResponse.json({ ok: true, wedding: result.wedding }, { status: 201 });
}
