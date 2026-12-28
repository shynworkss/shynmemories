"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle, Save, Globe } from "lucide-react";
import type { PublicWeddingData } from "@/types/wedding";

export function WeddingSettingsPanel({ wedding }: { wedding: PublicWeddingData }) {
  const router = useRouter();
  const [status, setStatus] = useState(wedding.status);
  const [publicEnabled, setPublicEnabled] = useState(wedding.publicEnabled);
  const [memoriesEnabled, setMemoriesEnabled] = useState(wedding.memoriesEnabled);
  const [accessMode, setAccessMode] = useState(wedding.accessMode);
  const [downloadPolicy, setDownloadPolicy] = useState(wedding.downloadPolicy);
  const [themeKey, setThemeKey] = useState(wedding.themeKey);
  const [noIndex, setNoIndex] = useState(wedding.noIndex);
  const [newPasscode, setNewPasscode] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const checklist = [
    {
      label: "Couple names configured",
      ok: Boolean(wedding.coupleNameOne && wedding.coupleNameTwo),
    },
    { label: "Wedding date & timezone set", ok: Boolean(wedding.weddingDate && wedding.timezone) },
    { label: "At least one venue configured", ok: wedding.venues.length > 0 },
    { label: "At least one event configured", ok: wedding.events.length > 0 },
  ];

  const allChecklistOk = checklist.every((c) => c.ok);

  const saveSettings = async (overridePublish?: boolean) => {
    setSaving(true);
    setMessage(null);
    const nextStatus = overridePublish ? "published" : status;
    const nextPublic = overridePublish ? true : publicEnabled;

    try {
      const res = await fetch(`/api/studio/weddings/${wedding.id}/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          publicEnabled: nextPublic,
          memoriesEnabled,
          accessMode,
          downloadPolicy,
          themeKey,
          noIndex,
          ...(newPasscode.trim() ? { passcode: newPasscode.trim() } : {}),
        }),
      });

      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setMessage({ ok: false, text: data.error || "Could not save settings." });
        setSaving(false);
        return;
      }

      if (overridePublish) {
        setStatus("published");
        setPublicEnabled(true);
      }
      setNewPasscode("");
      setMessage({
        ok: true,
        text: overridePublish
          ? "Wedding invitation published and live."
          : "Settings saved and logged in audit history.",
      });
      setSaving(false);
      router.refresh();
    } catch {
      setMessage({ ok: false, text: "Network error saving settings." });
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {message ? (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-2xl border p-4 text-sm ${
            message.ok
              ? "border-[#87927A] bg-[#ECF0E8] text-[#342522]"
              : "border-[#B42318]/40 bg-[#FEF3F2] text-[#B42318]"
          }`}
        >
          {message.ok ? (
            <CheckCircle2 className="h-4 w-4 text-[#5E7354]" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{message.text}</span>
        </div>
      ) : null}

      {/* Publish Checklist */}
      <section className="rounded-3xl border border-[#E7D9C9] bg-[#FFF9F2] p-6">
        <h2
          className="text-2xl font-medium text-[#682536]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Publish Checklist
        </h2>
        <ul className="mt-4 space-y-2 text-sm">
          {checklist.map((item) => (
            <li key={item.label} className="flex items-center gap-2.5">
              <CheckCircle2
                className={`h-4 w-4 ${item.ok ? "text-[#5E7354]" : "text-[#D8C49B]"}`}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={saving || !allChecklistOk}
            onClick={() => saveSettings(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#682536] px-6 text-sm font-medium text-[#FFF9F2] hover:bg-[#4B1926] disabled:opacity-50"
          >
            <Globe className="h-4 w-4" aria-hidden="true" />
            {status === "published" && publicEnabled
              ? "Published & Live"
              : "Publish Invitation"}
          </button>
        </div>
      </section>

      {/* Configuration Form */}
      <section className="rounded-3xl border border-[#E7D9C9] bg-[#FFF9F2] p-6 space-y-5">
        <h2
          className="text-2xl font-medium text-[#682536]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Theme, Access &amp; Download Rules
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="set-status" className="block text-sm font-medium">
              Project Status
            </label>
            <select
              id="set-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as PublicWeddingData["status"])}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8C49B] bg-white px-3"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label htmlFor="set-theme" className="block text-sm font-medium">
              Theme
            </label>
            <select
              id="set-theme"
              value={themeKey}
              onChange={(e) => setThemeKey(e.target.value as PublicWeddingData["themeKey"])}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8C49B] bg-white px-3"
            >
              <option value="watercolor_invitation">Watercolor Invitation</option>
              <option value="minimal_editorial">Minimal Editorial (Hook)</option>
              <option value="botanical_garden">Botanical / Garden (Hook)</option>
              <option value="dark_cinematic">Dark Cinematic (Hook)</option>
              <option value="traditional_heritage">Traditional Heritage (Hook)</option>
            </select>
          </div>

          <div>
            <label htmlFor="set-access" className="block text-sm font-medium">
              Private Memories Access
            </label>
            <select
              id="set-access"
              value={accessMode}
              onChange={(e) => setAccessMode(e.target.value as PublicWeddingData["accessMode"])}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8C49B] bg-white px-3"
            >
              <option value="passcode">Shared Passcode</option>
              <option value="couple_only">Couple Login Only</option>
              <option value="invite_token">Guest Invite Token</option>
              <option value="public_selected">Public Selected Gallery</option>
            </select>
          </div>

          <div>
            <label htmlFor="set-dl" className="block text-sm font-medium">
              Download Policy
            </label>
            <select
              id="set-dl"
              value={downloadPolicy}
              onChange={(e) =>
                setDownloadPolicy(e.target.value as PublicWeddingData["downloadPolicy"])
              }
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8C49B] bg-white px-3"
            >
              <option value="disabled">Disabled (Viewing Only)</option>
              <option value="web_only">Web-Sized Photos</option>
              <option value="high_res">High-Res Photos</option>
              <option value="selected_videos">Photos + Selected Videos</option>
              <option value="all_originals">All Original Masters</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="set-passcode" className="block text-sm font-medium">
            Rotate Gallery Passcode (Optional — replaces previous passcode)
          </label>
          <input
            id="set-passcode"
            type="text"
            value={newPasscode}
            onChange={(e) => setNewPasscode(e.target.value)}
            placeholder="Enter new passcode (min 4 chars)"
            className="mt-1.5 min-h-[44px] w-full max-w-sm rounded-xl border border-[#D8C49B] bg-white px-4"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={publicEnabled}
              onChange={(e) => setPublicEnabled(e.target.checked)}
              className="h-4 w-4 accent-[#682536]"
            />
            Public invitation link active
          </label>
          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={memoriesEnabled}
              onChange={(e) => setMemoriesEnabled(e.target.checked)}
              className="h-4 w-4 accent-[#682536]"
            />
            Memories gallery enabled
          </label>
          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={noIndex}
              onChange={(e) => setNoIndex(e.target.checked)}
              className="h-4 w-4 accent-[#682536]"
            />
            No-index (prevent search engine indexing)
          </label>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => saveSettings()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#682536] px-6 text-sm font-medium text-[#FFF9F2] hover:bg-[#4B1926] disabled:opacity-60"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </section>
    </div>
  );
}
