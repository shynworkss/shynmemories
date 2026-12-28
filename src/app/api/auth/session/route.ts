import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEMO_CLIENT_COOKIE, DEMO_STUDIO_COOKIE } from "@/lib/auth/session";

const loginSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("supabase"),
    email: z.string().email(),
    password: z.string().min(6),
  }),
  z.object({
    mode: z.literal("demo_staff"),
    role: z.enum(["platform_owner", "studio_admin", "media_manager"]),
  }),
  z.object({
    mode: z.literal("demo_client"),
    weddingSlug: z.string().min(2),
  }),
]);

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Please provide valid login credentials." },
      { status: 400 }
    );
  }

  if (parsed.data.mode === "supabase") {
    if (!isSupabaseAdminConfigured()) {
      return NextResponse.json(
        { ok: false, error: "Supabase Auth is not configured in environment variables." },
        { status: 503 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ ok: false, error: "Auth client error." }, { status: 500 });
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 401 });
    }

    return NextResponse.json({ ok: true });
  }

  // Demo mode cookies are ONLY allowed when Supabase is not configured
  if (isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Demo shortcut is disabled when Supabase is configured." },
      { status: 403 }
    );
  }

  const res = NextResponse.json({ ok: true });
  if (parsed.data.mode === "demo_staff") {
    res.cookies.set(DEMO_STUDIO_COOKIE, parsed.data.role, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
  } else {
    res.cookies.set(DEMO_CLIENT_COOKIE, parsed.data.weddingSlug, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
  }
  return res;
}

export async function DELETE() {
  if (isSupabaseAdminConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase?.auth.signOut();
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.delete(DEMO_STUDIO_COOKIE);
  res.cookies.delete(DEMO_CLIENT_COOKIE);
  return res;
}
