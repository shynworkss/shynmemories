"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Eye, EyeOff, ArrowRight, AlertCircle } from "lucide-react";
import { ShynWordmark } from "@/components/invitation/ShynWordmark";
import { WatercolorDivider } from "@/components/invitation/WatercolorDivider";
import { DEMO_PASSCODE } from "@/lib/db/demo-data";

export function AccessCodeForm({
  weddingSlug,
  coupleTitle,
  isDemo,
  accessMode,
}: {
  weddingSlug: string;
  coupleTitle: string;
  isDemo: boolean;
  accessMode: string;
}) {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/memories/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weddingSlug, passcode }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Incorrect passcode.");
        setSubmitting(false);
        return;
      }

      router.refresh();
    } catch {
      setError("Network error verifying passcode. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center shyn-paper-surface px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#E7D9C9] bg-[#FFF9F2] p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <ShynWordmark href={`/w/${weddingSlug}`} />
          <WatercolorDivider />
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F8F0E7] text-[#682536]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1
            className="mt-4 text-3xl font-medium text-[#682536] sm:text-4xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {coupleTitle}&apos;s Memories
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6E625B]">
            {accessMode === "couple_only"
              ? "This digital album is restricted to the couple's account."
              : "Enter the private gallery passcode shared by the couple or SHYN to view approved photos and films."}
          </p>
        </div>

        {accessMode !== "couple_only" ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-[#B42318]/40 bg-[#FEF3F2] p-3 text-xs text-[#B42318]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            ) : null}

            <div>
              <label
                htmlFor="gallery-passcode"
                className="block text-sm font-medium text-[#342522]"
              >
                Gallery Passcode
              </label>
              <div className="relative mt-1.5">
                <input
                  id="gallery-passcode"
                  type={showCode ? "text" : "password"}
                  required
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode"
                  className="min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white pr-12 pl-4 text-base text-[#342522]"
                />
                <button
                  type="button"
                  onClick={() => setShowCode((s) => !s)}
                  aria-pressed={showCode}
                  aria-label={showCode ? "Hide passcode" : "Show passcode"}
                  className="absolute top-1/2 right-1.5 -translate-y-1/2 inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#6E625B] hover:text-[#682536]"
                >
                  {showCode ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {isDemo ? (
              <p className="rounded-xl border border-[#D8C49B]/70 bg-[#F8F0E7] px-3.5 py-2.5 text-xs text-[#342522]">
                <strong>Demo Access Instructions:</strong> Use passcode{" "}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono font-semibold text-[#682536]">
                  {DEMO_PASSCODE}
                </code>{" "}
                to preview Riya &amp; Sanu&apos;s private album.
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#682536] px-6 py-3 text-sm font-medium text-[#FFF9F2] transition-colors hover:bg-[#4B1926] disabled:opacity-60"
            >
              {submitting ? "Unlocking..." : "Unlock Private Memories"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        ) : (
          <div className="mt-6 text-center">
            <a
              href="/client/login"
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#682536] px-6 py-3 text-sm font-medium text-[#FFF9F2]"
            >
              Sign in to Couple Portal
            </a>
          </div>
        )}

        <div className="mt-6 border-t border-[#E7D9C9] pt-4 text-center">
          <a
            href={`/w/${weddingSlug}`}
            className="text-xs font-medium text-[#682536] hover:underline"
          >
            Back to Wedding Invitation
          </a>
        </div>
      </div>
    </div>
  );
}
