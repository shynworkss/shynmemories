"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Shield, ArrowRight } from "lucide-react";
import { ShynWordmark } from "@/components/invitation/ShynWordmark";
import { WatercolorDivider } from "@/components/invitation/WatercolorDivider";

export function LoginCard({
  portal,
  isSupabaseConfigured,
}: {
  portal: "studio" | "client";
  isSupabaseConfigured: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const destination = portal === "studio" ? "/studio" : "/client";

  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "supabase", email, password }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Sign-in failed.");
        setLoading(false);
        return;
      }
      router.push(destination);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  };

  const handleDemoLogin = async (
    payload:
      | { mode: "demo_staff"; role: "platform_owner" | "studio_admin" | "media_manager" }
      | { mode: "demo_client"; weddingSlug: string }
  ) => {
    setError(null);
    setLoading(true);
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      router.push(destination);
      router.refresh();
    } else {
      setError("Unable to open local demo session.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center shyn-paper-surface px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#E7D9C9] bg-[#FFF9F2] p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <ShynWordmark href="/" />
          <WatercolorDivider />
          <h1
            className="text-3xl font-medium text-[#682536]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {portal === "studio" ? "SHYN Studio Login" : "Couple & Client Portal"}
          </h1>
          <p className="mt-2 text-sm text-[#6E625B]">
            {portal === "studio"
              ? "Sign in to create wedding websites, curate memories, and manage RSVPs."
              : "Sign in to review your gallery, approve photos, and check hosting status."}
          </p>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-xl border border-[#B42318]/40 bg-[#FEF3F2] p-3 text-xs text-[#B42318]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        {isSupabaseConfigured ? (
          <form onSubmit={handleSupabaseLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-[#342522]">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4 text-base text-[#342522]"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-[#342522]">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4 text-base text-[#342522]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#682536] px-6 py-3 text-sm font-medium text-[#FFF9F2] hover:bg-[#4B1926] disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-[#D8C49B] bg-[#FBF1D4]/60 p-4 text-xs leading-relaxed text-[#342522]">
              <div className="flex items-center gap-2 font-semibold text-[#682536]">
                <Shield className="h-4 w-4" aria-hidden="true" />
                Local Demo Mode (Supabase Auth Not Connected)
              </div>
              <p className="mt-1">
                Configure <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
                <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>, and{" "}
                <code>SUPABASE_SERVICE_ROLE_KEY</code> in <code>.env.local</code> for
                production Supabase authentication. Meanwhile, test role-based access
                locally below:
              </p>
            </div>

            {portal === "studio" ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin({ mode: "demo_staff", role: "platform_owner" })}
                  className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-[#682536] bg-[#682536] px-4 py-2.5 text-left text-sm font-medium text-[#FFF9F2] hover:bg-[#4B1926]"
                >
                  <span>Continue as Platform Owner</span>
                  <span className="text-[11px] opacity-85">Full Access</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin({ mode: "demo_staff", role: "studio_admin" })}
                  className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-[#D8C49B] bg-white px-4 py-2.5 text-left text-sm font-medium text-[#342522] hover:border-[#682536]"
                >
                  <span>Continue as Studio Admin</span>
                  <span className="text-[11px] text-[#6E625B]">Weddings &amp; RSVPs</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin({ mode: "demo_staff", role: "media_manager" })}
                  className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-[#D8C49B] bg-white px-4 py-2.5 text-left text-sm font-medium text-[#342522] hover:border-[#682536]"
                >
                  <span>Continue as Media Manager</span>
                  <span className="text-[11px] text-[#6E625B]">Media Only (No RSVPs)</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoLogin({ mode: "demo_client", weddingSlug: "riya-sanu" })}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#682536] px-6 py-3 text-sm font-medium text-[#FFF9F2] hover:bg-[#4B1926]"
              >
                Enter Demo Couple Portal (Riya &amp; Sanu)
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
