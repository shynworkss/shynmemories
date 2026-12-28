"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle, Save, Send, ShieldCheck } from "lucide-react";
import type { PublicWeddingData } from "@/types/wedding";

export function ClientSettingsPanel({ wedding }: { wedding: PublicWeddingData }) {
  const router = useRouter();
  const [accessMode, setAccessMode] = useState(
    wedding.accessMode === "invite_token" ? "passcode" : wedding.accessMode
  );
  const [downloadPolicy, setDownloadPolicy] = useState(
    wedding.downloadPolicy === "all_originals" ? "high_res" : wedding.downloadPolicy
  );
  const [noIndex, setNoIndex] = useState(wedding.noIndex);
  const [passcode, setPasscode] = useState("");
  const [saving, setSaving] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [requestType, setRequestType] = useState<
    "invitation_edit" | "album_prints" | "hosting_renewal" | "archive_export"
  >("album_prints");
  const [requestNotes, setRequestNotes] = useState("");
  const [sendingReq, setSendingReq] = useState(false);
  const [reqMsg, setReqMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSavePrivacy = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSettingsMsg(null);
    try {
      const res = await fetch(`/api/client/weddings/${wedding.id}/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accessMode,
          downloadPolicy,
          noIndex,
          ...(passcode.trim() ? { passcode: passcode.trim() } : {}),
        }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setSettingsMsg({ ok: false, text: data.error || "Could not update settings." });
      } else {
        setPasscode("");
        setSettingsMsg({
          ok: true,
          text: "Your privacy and download preferences have been updated.",
        });
        router.refresh();
      }
    } catch {
      setSettingsMsg({ ok: false, text: "Network error saving preferences." });
    } finally {
      setSaving(false);
    }
  };

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingReq(true);
    setReqMsg(null);
    try {
      const res = await fetch(`/api/client/weddings/${wedding.id}/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestType, notes: requestNotes }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string; error?: string };
      if (!res.ok || !data.ok) {
        setReqMsg({ ok: false, text: data.error || "Unable to submit request." });
      } else {
        setRequestNotes("");
        setReqMsg({
          ok: true,
          text: data.message || "Request saved for SHYN.",
        });
      }
    } catch {
      setReqMsg({ ok: false, text: "Network error sending request." });
    } finally {
      setSendingReq(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Privacy & Downloads */}
      <form
        onSubmit={handleSavePrivacy}
        className="space-y-5 rounded-3xl border border-[#E7D9C9] bg-[#FFFDF9] p-6 lg:col-span-7"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#B4935A]" aria-hidden="true" />
          <h2
            className="text-3xl font-normal text-[#342522]"
            style={{ fontFamily: "var(--font-script)" }}
          >
            Memories Privacy &amp; Downloads
          </h2>
        </div>

        {settingsMsg ? (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${
              settingsMsg.ok
                ? "border-[#87927A] bg-[#ECF0E8] text-[#342522]"
                : "border-[#B42318]/40 bg-[#FEF3F2] text-[#B42318]"
            }`}
          >
            {settingsMsg.ok ? (
              <CheckCircle2 className="h-4 w-4 text-[#5E7354]" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{settingsMsg.text}</span>
          </div>
        ) : null}

        <div>
          <label htmlFor="cli-access" className="block text-sm font-medium">
            Who Can View Your Memories Vault?
          </label>
          <select
            id="cli-access"
            value={accessMode}
            onChange={(e) =>
              setAccessMode(e.target.value as "passcode" | "couple_only" | "public_selected")
            }
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8C49B] bg-white px-3 text-sm"
          >
            <option value="passcode">Private with Shared Guest Passcode</option>
            <option value="couple_only">Couple-Only Login (Strictly Private)</option>
            <option value="public_selected">Public Selected Gallery</option>
          </select>
        </div>

        <div>
          <label htmlFor="cli-dl" className="block text-sm font-medium">
            Guest Download Permissions
          </label>
          <select
            id="cli-dl"
            value={downloadPolicy}
            onChange={(e) =>
              setDownloadPolicy(
                e.target.value as "disabled" | "web_only" | "high_res" | "selected_videos"
              )
            }
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8C49B] bg-white px-3 text-sm"
          >
            <option value="disabled">Viewing Only (Downloads Disabled)</option>
            <option value="web_only">Allow Web-Sized Photo Downloads</option>
            <option value="high_res">Allow High-Resolution Photo Downloads</option>
            <option value="selected_videos">Allow Photos + Selected Videos</option>
          </select>
        </div>

        {accessMode === "passcode" ? (
          <div>
            <label htmlFor="cli-pass" className="block text-sm font-medium">
              Update Guest Passcode (Optional)
            </label>
            <input
              id="cli-pass"
              type="text"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter new 4+ character passcode"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8C49B] bg-white px-3.5 text-sm"
            />
            <p className="mt-1 text-[11px] text-[#6E625B]">
              Passcodes are hashed immediately; updating replaces any previous shared code.
            </p>
          </div>
        ) : null}

        <label className="flex items-center gap-2.5 text-sm">
          <input
            type="checkbox"
            checked={noIndex}
            onChange={(e) => setNoIndex(e.target.checked)}
            className="h-4 w-4 accent-[#682536]"
          />
          Keep invitation unlisted from search engines (Google / Bing)
        </label>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#3B4A2F] px-6 text-xs font-medium uppercase tracking-wider text-[#FFFDF9] hover:bg-[#2C3823] disabled:opacity-60"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? "Saving..." : "Save Privacy Preferences"}
        </button>
      </form>

      {/* Request Edits / Prints / Renewal */}
      <form
        onSubmit={handleSendRequest}
        className="space-y-4 rounded-3xl border border-[#E7D9C9] bg-[#FFFDF9] p-6 lg:col-span-5"
      >
        <h2
          className="text-3xl font-normal text-[#342522]"
          style={{ fontFamily: "var(--font-script)" }}
        >
          Request Prints or Edits
        </h2>
        <p className="text-xs leading-relaxed text-[#6E625B]">
          Need a copy tweak on your invitation, a fine-art wedding album, or a hosting
          extension? Send a direct note to SHYN Bengaluru.
        </p>

        {reqMsg ? (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${
              reqMsg.ok
                ? "border-[#87927A] bg-[#ECF0E8] text-[#342522]"
                : "border-[#B42318]/40 bg-[#FEF3F2] text-[#B42318]"
            }`}
          >
            {reqMsg.ok ? (
              <CheckCircle2 className="h-4 w-4 text-[#5E7354]" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{reqMsg.text}</span>
          </div>
        ) : null}

        <div>
          <label htmlFor="cli-req-type" className="block text-sm font-medium">
            Request Type
          </label>
          <select
            id="cli-req-type"
            value={requestType}
            onChange={(e) =>
              setRequestType(
                e.target.value as
                  | "invitation_edit"
                  | "album_prints"
                  | "hosting_renewal"
                  | "archive_export"
              )
            }
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8C49B] bg-white px-3 text-sm"
          >
            <option value="album_prints">Fine-Art Prints / Coffee Table Book</option>
            <option value="invitation_edit">Invitation Text / Schedule Update</option>
            <option value="hosting_renewal">Extend Memory Vault Hosting</option>
            <option value="archive_export">Request Full Original Archive Export</option>
          </select>
        </div>

        <div>
          <label htmlFor="cli-req-notes" className="block text-sm font-medium">
            Details for SHYN Team
          </label>
          <textarea
            id="cli-req-notes"
            required
            rows={4}
            value={requestNotes}
            onChange={(e) => setRequestNotes(e.target.value)}
            placeholder="Share photo titles, updated timings, or print size preferences..."
            className="mt-1.5 w-full rounded-xl border border-[#D8C49B] bg-white px-3.5 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={sendingReq}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#682536] px-5 text-xs font-medium uppercase tracking-wider text-[#FFFDF9] hover:bg-[#4B1926] disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {sendingReq ? "Sending..." : "Send Request to SHYN"}
        </button>
      </form>
    </div>
  );
}
