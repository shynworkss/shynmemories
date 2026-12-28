"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, Check } from "lucide-react";

function slugifyCouple(a: string, b: string): string {
  return `${a}-${b}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

const STEPS = [
  "Couple & Slug",
  "Date & Theme",
  "Venue & City",
  "Memories & RSVP",
];

export function WeddingWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [coupleNameOne, setCoupleNameOne] = useState("");
  const [coupleNameTwo, setCoupleNameTwo] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [invitationLine, setInvitationLine] = useState("Together with their families");
  const [weddingDate, setWeddingDate] = useState("2026-12-12T09:30");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [themeKey, setThemeKey] = useState("watercolor_invitation");
  const [storyIntro, setStoryIntro] = useState("");
  const [venueName, setVenueName] = useState("");
  const [venueAddress, setVenueAddress] = useState("");
  const [venueCity, setVenueCity] = useState("Bengaluru");
  const [venueState, setVenueState] = useState("Karnataka");
  const [venueCountry, setVenueCountry] = useState("India");
  const [accessMode, setAccessMode] = useState("passcode");
  const [passcode, setPasscode] = useState("");
  const [downloadPolicy, setDownloadPolicy] = useState("web_only");
  const [rsvpEnabled, setRsvpEnabled] = useState(true);
  const [memoriesEnabled, setMemoriesEnabled] = useState(true);
  const [noIndex, setNoIndex] = useState(false);

  const updatePartnerOne = (val: string) => {
    setCoupleNameOne(val);
    if (!slugEdited) setSlug(slugifyCouple(val, coupleNameTwo));
  };

  const updatePartnerTwo = (val: string) => {
    setCoupleNameTwo(val);
    if (!slugEdited) setSlug(slugifyCouple(coupleNameOne, val));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const isoDate = `${weddingDate}:00+05:30`;
      const res = await fetch("/api/studio/weddings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coupleNameOne,
          coupleNameTwo,
          slug,
          invitationLine,
          weddingDate: isoDate,
          timezone,
          themeKey,
          storyIntro,
          venueName,
          venueAddress,
          venueCity,
          venueState,
          venueCountry,
          accessMode,
          downloadPolicy,
          rsvpEnabled,
          memoriesEnabled,
          noIndex,
          passcode,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        error?: string;
        wedding?: { id: string };
      };
      if (!res.ok || !data.ok || !data.wedding) {
        setError(data.error || "Could not create wedding project.");
        setSubmitting(false);
        return;
      }

      router.push(`/studio/weddings/${data.wedding.id}`);
      router.refresh();
    } catch {
      setError("Network error creating wedding project.");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-[#E7D9C9] bg-[#FFF9F2] p-6 shadow-xs sm:p-8">
      <nav aria-label="Wizard progress" className="mb-8">
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEPS.map((label, idx) => (
            <li
              key={label}
              aria-current={step === idx ? "step" : undefined}
              className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                step === idx
                  ? "border-[#682536] bg-[#682536] text-[#FFF9F2]"
                  : idx < step
                    ? "border-[#87927A] bg-[#ECF0E8] text-[#342522]"
                    : "border-[#E7D9C9] bg-[#F8F0E7]/60 text-[#6E625B]"
              }`}
            >
              <span className="block text-[10px] uppercase tracking-wider opacity-80">
                Step {idx + 1}
              </span>
              {label}
            </li>
          ))}
        </ol>
      </nav>

      {error ? (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2 rounded-xl border border-[#B42318]/40 bg-[#FEF3F2] p-3.5 text-sm text-[#B42318]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-6">
        {step === 0 ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="wiz-p1" className="block text-sm font-medium">
                  Partner 1 Name *
                </label>
                <input
                  id="wiz-p1"
                  required
                  value={coupleNameOne}
                  onChange={(e) => updatePartnerOne(e.target.value)}
                  placeholder="e.g. Ananya"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4"
                />
              </div>
              <div>
                <label htmlFor="wiz-p2" className="block text-sm font-medium">
                  Partner 2 Name *
                </label>
                <input
                  id="wiz-p2"
                  required
                  value={coupleNameTwo}
                  onChange={(e) => updatePartnerTwo(e.target.value)}
                  placeholder="e.g. Vikram"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4"
                />
              </div>
            </div>

            <div>
              <label htmlFor="wiz-slug" className="block text-sm font-medium">
                Invitation URL Slug *
              </label>
              <div className="mt-1.5 flex items-center rounded-xl border border-[#D8C49B] bg-white px-3">
                <span className="text-xs text-[#81746C]">/w/</span>
                <input
                  id="wiz-slug"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(e.target.value.toLowerCase());
                  }}
                  placeholder="ananya-vikram"
                  className="min-h-[48px] w-full bg-transparent px-2 text-base focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="wiz-invite-line" className="block text-sm font-medium">
                Family Invitation Line
              </label>
              <input
                id="wiz-invite-line"
                value={invitationLine}
                onChange={(e) => setInvitationLine(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4"
              />
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="wiz-date" className="block text-sm font-medium">
                  Primary Wedding Date &amp; Time *
                </label>
                <input
                  id="wiz-date"
                  type="datetime-local"
                  required
                  value={weddingDate}
                  onChange={(e) => setWeddingDate(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4"
                />
              </div>
              <div>
                <label htmlFor="wiz-tz" className="block text-sm font-medium">
                  Timezone
                </label>
                <select
                  id="wiz-tz"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4"
                >
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                  <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                  <option value="Europe/London">Europe/London (GMT/BST)</option>
                  <option value="America/New_York">America/New_York (ET)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="wiz-theme" className="block text-sm font-medium">
                Visual Theme Template
              </label>
              <select
                id="wiz-theme"
                value={themeKey}
                onChange={(e) => setThemeKey(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4"
              >
                <option value="watercolor_invitation">
                  Watercolor Invitation (Full SHYN Signature Theme)
                </option>
                <option value="minimal_editorial">Minimal Editorial (Token Hook)</option>
                <option value="botanical_garden">Botanical / Garden (Token Hook)</option>
                <option value="dark_cinematic">Dark Cinematic (Token Hook)</option>
                <option value="traditional_heritage">Traditional Heritage (Token Hook)</option>
              </select>
            </div>

            <div>
              <label htmlFor="wiz-story" className="block text-sm font-medium">
                Our Story Introduction (Optional)
              </label>
              <textarea
                id="wiz-story"
                rows={3}
                value={storyIntro}
                onChange={(e) => setStoryIntro(e.target.value)}
                placeholder="Write a warm paragraph introducing the couple..."
                className="mt-1.5 w-full rounded-xl border border-[#D8C49B] bg-white px-4 py-2.5"
              />
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <div>
              <label htmlFor="wiz-vname" className="block text-sm font-medium">
                Primary Venue Name *
              </label>
              <input
                id="wiz-vname"
                required
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                placeholder="e.g. Taj West End, Bengaluru"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4"
              />
            </div>
            <div>
              <label htmlFor="wiz-vaddr" className="block text-sm font-medium">
                Street Address *
              </label>
              <input
                id="wiz-vaddr"
                required
                value={venueAddress}
                onChange={(e) => setVenueAddress(e.target.value)}
                placeholder="e.g. 25 Race Course Road"
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="wiz-city" className="block text-sm font-medium">
                  City *
                </label>
                <input
                  id="wiz-city"
                  required
                  value={venueCity}
                  onChange={(e) => setVenueCity(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4"
                />
              </div>
              <div>
                <label htmlFor="wiz-state" className="block text-sm font-medium">
                  State *
                </label>
                <input
                  id="wiz-state"
                  required
                  value={venueState}
                  onChange={(e) => setVenueState(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4"
                />
              </div>
              <div>
                <label htmlFor="wiz-country" className="block text-sm font-medium">
                  Country *
                </label>
                <input
                  id="wiz-country"
                  required
                  value={venueCountry}
                  onChange={(e) => setVenueCountry(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4"
                />
              </div>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="wiz-access" className="block text-sm font-medium">
                  Memories Access Model
                </label>
                <select
                  id="wiz-access"
                  value={accessMode}
                  onChange={(e) => setAccessMode(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4"
                >
                  <option value="passcode">Private with Shared Passcode</option>
                  <option value="couple_only">Couple-Only Login</option>
                  <option value="invite_token">Guest Invite Token</option>
                  <option value="public_selected">Public Selected Gallery</option>
                </select>
              </div>
              <div>
                <label htmlFor="wiz-dl" className="block text-sm font-medium">
                  Download Policy
                </label>
                <select
                  id="wiz-dl"
                  value={downloadPolicy}
                  onChange={(e) => setDownloadPolicy(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4"
                >
                  <option value="web_only">Download Web-Sized Photos</option>
                  <option value="high_res">Download High-Res Photos</option>
                  <option value="selected_videos">Photos + Selected Videos</option>
                  <option value="all_originals">All Original Masters</option>
                  <option value="disabled">Viewing Only (Downloads Disabled)</option>
                </select>
              </div>
            </div>

            {accessMode === "passcode" ? (
              <div>
                <label htmlFor="wiz-pass" className="block text-sm font-medium">
                  Initial Guest Gallery Passcode (hashed before storage)
                </label>
                <input
                  id="wiz-pass"
                  type="text"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="e.g. ANANYAVIKRAM26"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4"
                />
              </div>
            ) : null}

            <div className="space-y-2.5 pt-2">
              <label className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={rsvpEnabled}
                  onChange={(e) => setRsvpEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#682536]"
                />
                Enable guest RSVP form on public invitation
              </label>
              <label className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={memoriesEnabled}
                  onChange={(e) => setMemoriesEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#682536]"
                />
                Enable Private Memories vault route
              </label>
              <label className="flex items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={noIndex}
                  onChange={(e) => setNoIndex(e.target.checked)}
                  className="h-4 w-4 accent-[#682536]"
                />
                Unlisted / No-index (hide invitation from search engines)
              </label>
            </div>
          </div>
        ) : null}

        <div className="flex items-center justify-between border-t border-[#E7D9C9] pt-6">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D8C49B] px-5 text-sm font-medium text-[#342522] disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#682536] px-6 text-sm font-medium text-[#FFF9F2] hover:bg-[#4B1926]"
            >
              Next Step
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#682536] px-6 text-sm font-medium text-[#FFF9F2] hover:bg-[#4B1926] disabled:opacity-60"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              {submitting ? "Creating Draft..." : "Create Draft Wedding"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
