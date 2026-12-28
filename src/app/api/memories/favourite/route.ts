import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getWeddingById, toggleMediaFavourite } from "@/lib/db/repository";
import { checkMemoriesAccess } from "@/lib/auth/memories-access";

const favSchema = z.object({
  weddingId: z.string().min(1),
  mediaItemId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const parsed = favSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  const wedding = await getWeddingById(parsed.data.weddingId);
  if (!wedding) {
    return NextResponse.json({ ok: false, error: "Wedding not found" }, { status: 404 });
  }

  const access = await checkMemoriesAccess(wedding);
  if (!access.authorized || !access.guestSessionId) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const isFavourite = await toggleMediaFavourite({
    weddingId: wedding.id,
    mediaItemId: parsed.data.mediaItemId,
    sessionId: access.guestSessionId,
  });

  return NextResponse.json({ ok: true, isFavourite });
}
