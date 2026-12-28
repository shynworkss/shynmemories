"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, AlertCircle, Send, CalendarPlus } from "lucide-react";
import { rsvpSubmissionSchema, type RsvpSubmissionInput } from "@/lib/validation/schemas";
import type { RsvpConfig, WeddingEvent } from "@/types/wedding";
import {
  buildGoogleCalendarBundleUrl,
  buildGoogleCalendarEventUrl,
} from "@/lib/calendar/google";
import { BotanicalVineDivider } from "@/components/invitation/BotanicalSway";
import { CoupleMonogramCrest } from "@/components/invitation/EnvelopeIntro";
import { RestingButterfly, RestingLeaf } from "@/components/invitation/GardenAtmosphere";
import { SectionReveal } from "@/components/invitation/animations/SectionReveal";
import type { PublicBlessingNote } from "@/components/invitation/BlessingsWall";

interface RsvpServerResponse {
  ok: boolean;
  updatedExisting?: boolean;
  emailSent?: boolean;
  message?: string;
  error?: string;
}

export function RsvpForm({
  weddingSlug,
  coupleTitle,
  rsvpConfig,
  events,
  initialGuestName,
  monogramText,
  onSuccess,
}: {
  weddingSlug: string;
  coupleTitle: string;
  rsvpConfig: RsvpConfig;
  events: WeddingEvent[];
  initialGuestName?: string | null;
  monogramText?: string;
  onSuccess?: (note: PublicBlessingNote) => void;
}) {
  const [serverResult, setServerResult] = useState<RsvpServerResponse | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [deadlinePassed, setDeadlinePassed] = useState(false);
  const [autoAddGoogleCal, setAutoAddGoogleCal] = useState(true);
  const [confirmedEvents, setConfirmedEvents] = useState<WeddingEvent[]>([]);
  const [confirmedAttendance, setConfirmedAttendance] = useState<"yes" | "no" | "maybe" | null>(null);

  useEffect(() => {
    if (!rsvpConfig.deadline) return;
    const deadlineMs = new Date(rsvpConfig.deadline).getTime();
    const t = window.setTimeout(() => {
      setDeadlinePassed(deadlineMs < Date.now());
    }, 0);
    return () => window.clearTimeout(t);
  }, [rsvpConfig.deadline]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RsvpSubmissionInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(rsvpSubmissionSchema as any),
    mode: "onBlur",
    defaultValues: {
      weddingSlug,
      guestName: initialGuestName || "",
      phone: "",
      email: "",
      attendanceStatus: "yes",
      guestCount: 1,
      attendingEventIds: events.map((e) => e.id),
      message: "",
      isPublicBlessing: true,
      consentAccepted: true,
      website: "",
    },
  });

  const attendance = useWatch({ control, name: "attendanceStatus" });

  const onSubmit = async (values: RsvpSubmissionInput) => {
    setServerError(null);
    setServerResult(null);

    if (rsvpConfig.requirePhone && !values.phone?.trim()) {
      setServerError("Please provide your phone number so the hosts can coordinate with you.");
      return;
    }

    const selectedEvents =
      values.attendanceStatus === "no"
        ? []
        : values.attendingEventIds.length > 0
          ? events.filter((ev) => values.attendingEventIds.includes(ev.id))
          : events;

    // Pre-open synchronously inside click gesture when guest agreed to attend & opted in,
    // then navigate ONLY after the server confirms persistence (close immediately on error).
    const gcalPopup =
      values.attendanceStatus === "yes" &&
      autoAddGoogleCal &&
      selectedEvents.length > 0 &&
      typeof window !== "undefined"
        ? window.open("about:blank", "_blank")
        : null;

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = (await res.json()) as RsvpServerResponse;
      if (!res.ok || !data.ok) {
        gcalPopup?.close();
        setServerError(data.error || "Unable to save your RSVP right now. Please try again.");
        return;
      }

      setConfirmedEvents(selectedEvents);
      setConfirmedAttendance(values.attendanceStatus);
      setServerResult(data);

      if (gcalPopup && !gcalPopup.closed) {
        try {
          gcalPopup.opener = null;
          gcalPopup.location.href = buildGoogleCalendarBundleUrl({
            coupleTitle,
            events: selectedEvents,
          });
        } catch {
          gcalPopup.close();
        }
      }

      const trimmedNote = values.message?.trim();
      if (trimmedNote && values.isPublicBlessing && onSuccess) {
        onSuccess({
          id:
            typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
              ? crypto.randomUUID()
              : `note-${values.guestName.length}-${trimmedNote.length}`,
          guestName: values.guestName.trim(),
          message: trimmedNote,
        });
      }
    } catch {
      gcalPopup?.close();
      setServerError("Network error while sending your RSVP. Please try again.");
    }
  };

  if (!rsvpConfig.enabled || deadlinePassed) {
    return (
      <section id="rsvp" className="border-b border-[#E7D9C9] bg-[#F8F0E7]/50 py-16 sm:py-24">
        <div className="relative z-10 mx-auto max-w-2xl px-4 text-center sm:px-6">
          <h2
            className="text-4xl font-normal text-[#342522]"
            style={{ fontFamily: "var(--font-script)" }}
          >
            RSVP
          </h2>
          <BotanicalVineDivider />
          <p className="rounded-2xl border border-[#E7D9C9] bg-[#FFF9F2] p-6 text-sm text-[#6E625B]">
            {deadlinePassed
              ? `The RSVP window for ${coupleTitle}'s celebration has closed. Please reach out to the families directly if you need to update your plans.`
              : `Online RSVPs are currently closed for ${coupleTitle}'s wedding.`}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="rsvp" className="border-b border-[#E7D9C9]/70 bg-transparent py-10 sm:py-16">
      <div className="relative z-10 mx-auto max-w-2xl px-4 sm:px-6">
        <SectionReveal className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#81746C]">
            Kindly Respond
          </p>
          <h2
            className="mt-1 pt-1 text-4xl font-normal leading-[1.18] text-[#342522] sm:text-5xl"
            style={{ fontFamily: "var(--font-script)" }}
          >
            RSVP
          </h2>
          <BotanicalVineDivider />
          <p className="text-sm text-[#6E625B] sm:text-base">
            We would love to celebrate with you. Please let us know if you can join{" "}
            {coupleTitle}.
          </p>
        </SectionReveal>

        <SectionReveal delay={0.08} className="relative z-10 mt-8 rounded-3xl border border-[#D8C49B] bg-[#FFF9F2] p-6 ring-1 ring-[#D8C49B]/45 ring-offset-4 ring-offset-[#FAF7F2] shadow-xs sm:p-8">
          <RestingButterfly
            tone="wine"
            size="md"
            className="-top-4 right-6 rotate-12"
          />
          <RestingLeaf
            size="sm"
            flip
            className="-bottom-3 -left-2 rotate-12"
          />
          {monogramText ? (
            <div className="mb-5 flex justify-center">
              <CoupleMonogramCrest initials={monogramText} size="sm" />
            </div>
          ) : null}
          {serverResult?.ok ? (
            <div role="status" aria-live="polite" className="space-y-4 text-center py-4">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#5E7354]" aria-hidden="true" />
              <h3
                className="text-3xl font-medium text-[#682536]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {serverResult.updatedExisting
                  ? "Your RSVP has been updated"
                  : "Thank you — your RSVP is saved"}
              </h3>
              <p className="text-sm text-[#342522]">
                {serverResult.message}
              </p>
              <p className="text-xs text-[#6E625B]">
                {serverResult.emailSent
                  ? "A confirmation email has been sent to your address."
                  : "Your response has been recorded directly with the couple and SHYN."}
              </p>

              {confirmedAttendance !== "no" && confirmedEvents.length > 0 ? (
                <div className="mx-auto mt-4 max-w-md rounded-2xl border border-[#D8C49B] bg-[#FAF7F2] p-4 text-left">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3B4A2F]">
                    Save Your Celebrations
                  </p>
                  <p className="mt-1 text-xs text-[#6E625B]">
                    Add the celebrations you confirmed straight to your Google Calendar.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a
                      href={buildGoogleCalendarBundleUrl({
                        coupleTitle,
                        events: confirmedEvents,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#3B4A2F] px-4 py-1.5 text-xs font-medium text-[#FFFDF9] hover:bg-[#2C3823]"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add to Google Calendar
                    </a>
                  </div>
                  {confirmedEvents.length > 1 ? (
                    <div className="mt-3 border-t border-[#E7D9C9] pt-2.5">
                      <p className="mb-1.5 text-[11px] font-medium text-[#6E625B]">
                        Or save individual ceremonies in Google Calendar:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {confirmedEvents.map((ev) => (
                          <a
                            key={ev.id}
                            href={buildGoogleCalendarEventUrl({ coupleTitle, event: ev })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[30px] items-center rounded-full border border-[#E7D9C9] bg-[#FFFDF9] px-2.5 py-0.5 text-[11px] font-medium text-[#682536] hover:border-[#682536]"
                          >
                            + {ev.title.replace(" Ceremony", "")}
                          </a>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => setServerResult(null)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#D8C49B] px-5 py-2 text-sm font-medium text-[#682536] hover:bg-[#F8F0E7]"
              >
                Submit or update another response
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              aria-labelledby="rsvp-form-heading"
              className="space-y-6"
            >
              <span id="rsvp-form-heading" className="sr-only">
                Wedding RSVP Form for {coupleTitle}
              </span>

              {/* Honeypot field — visually and AT hidden */}
              <div className="visually-hidden" aria-hidden="true">
                <label htmlFor="rsvp-website">Website</label>
                <input
                  id="rsvp-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  {...register("website")}
                />
              </div>

              {serverError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#B42318]/40 bg-[#FEF3F2] p-3.5 text-sm text-[#B42318]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{serverError}</span>
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="rsvp-guest-name"
                  className="block text-sm font-medium text-[#342522]"
                >
                  Your Full Name <span aria-hidden="true" className="text-[#682536]">*</span>
                </label>
                <input
                  id="rsvp-guest-name"
                  type="text"
                  required
                  autoComplete="name"
                  enterKeyHint="next"
                  aria-invalid={errors.guestName ? "true" : "false"}
                  aria-describedby={errors.guestName ? "rsvp-name-err" : undefined}
                  placeholder="e.g. Aarav & Meera Nair"
                  {...register("guestName")}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4 py-2.5 text-base text-[#342522] placeholder:text-[#81746C]/70"
                />
                {errors.guestName ? (
                  <p id="rsvp-name-err" className="mt-1.5 text-xs text-[#B42318]">
                    Error: {errors.guestName.message}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="rsvp-phone"
                    className="block text-sm font-medium text-[#342522]"
                  >
                    Phone / WhatsApp {rsvpConfig.requirePhone ? "*" : "(Optional)"}
                  </label>
                  <input
                    id="rsvp-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required={rsvpConfig.requirePhone}
                    placeholder="+91 98450 00000"
                    {...register("phone")}
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4 py-2.5 text-base text-[#342522] placeholder:text-[#81746C]/70"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rsvp-email"
                    className="block text-sm font-medium text-[#342522]"
                  >
                    Email Address (Optional)
                  </label>
                  <input
                    id="rsvp-email"
                    type="email"
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    aria-invalid={errors.email ? "true" : "false"}
                    aria-describedby={errors.email ? "rsvp-email-err" : undefined}
                    placeholder="you@example.com"
                    {...register("email")}
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4 py-2.5 text-base text-[#342522] placeholder:text-[#81746C]/70"
                  />
                  {errors.email ? (
                    <p id="rsvp-email-err" className="mt-1.5 text-xs text-[#B42318]">
                      Error: {errors.email.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <fieldset>
                <legend className="text-sm font-medium text-[#342522]">
                  Will you be attending? <span aria-hidden="true" className="text-[#682536]">*</span>
                </legend>
                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                  {[
                    { value: "yes", label: "Yes, joyfully attending" },
                    { value: "maybe", label: "Not sure yet" },
                    { value: "no", label: "Regretfully unable" },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className="flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#E7D9C9] bg-[#F8F0E7]/60 px-3.5 py-2.5 text-sm text-[#342522] has-[:checked]:border-[#682536] has-[:checked]:bg-[#682536]/8"
                    >
                      <input
                        type="radio"
                        value={opt.value}
                        {...register("attendanceStatus")}
                        className="h-4 w-4 accent-[#682536]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {attendance !== "no" && rsvpConfig.allowPlusOnes ? (
                <div>
                  <label
                    htmlFor="rsvp-guest-count"
                    className="block text-sm font-medium text-[#342522]"
                  >
                    Total Number of Guests
                  </label>
                  <select
                    id="rsvp-guest-count"
                    {...register("guestCount", { valueAsNumber: true })}
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#D8C49B] bg-white px-4 py-2.5 text-base text-[#342522]"
                  >
                    {Array.from(
                      { length: Math.max(1, rsvpConfig.maxGuestsPerRsvp) },
                      (_, i) => i + 1
                    ).map((count) => (
                      <option key={count} value={count}>
                        {count} {count === 1 ? "Guest" : "Guests"}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {attendance !== "no" &&
              rsvpConfig.allowEventSelection &&
              events.length > 0 ? (
                <fieldset>
                  <legend className="text-sm font-medium text-[#342522]">
                    Celebrations you plan to attend
                  </legend>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {events.map((ev) => (
                      <label
                        key={ev.id}
                        className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#E7D9C9] bg-white px-3.5 py-2 text-sm text-[#342522] has-[:checked]:border-[#B4935A]"
                      >
                        <input
                          type="checkbox"
                          value={ev.id}
                          {...register("attendingEventIds")}
                          className="h-4 w-4 accent-[#682536]"
                        />
                        <span>{ev.title}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : null}

              {rsvpConfig.collectDietaryNotes ? (
                <div>
                  <label
                    htmlFor="rsvp-message"
                    className="block text-sm font-medium text-[#342522]"
                  >
                    Blessings or Dietary Notes (Optional)
                  </label>
                  <textarea
                    id="rsvp-message"
                    rows={3}
                    placeholder="Share a warm note for the couple or any dietary preferences..."
                    {...register("message")}
                    className="mt-1.5 w-full rounded-xl border border-[#D8C49B] bg-white px-4 py-2.5 text-base text-[#342522] placeholder:text-[#81746C]/70"
                  />
                  <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-[#6E625B]">
                    <input
                      type="checkbox"
                      {...register("isPublicBlessing")}
                      className="h-4 w-4 shrink-0 accent-[#682536]"
                    />
                    <span>Share my wish on the couple&apos;s public Blessings Wall</span>
                  </label>
                </div>
              ) : null}

              <div className="rounded-xl border border-[#E7D9C9] bg-[#F8F0E7]/70 p-4">
                <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-[#342522]">
                  <input
                    type="checkbox"
                    {...register("consentAccepted")}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#682536]"
                  />
                  <span>{rsvpConfig.privacyNotice}</span>
                </label>
                {errors.consentAccepted ? (
                  <p className="mt-1.5 text-xs text-[#B42318]">
                    Error: {errors.consentAccepted.message}
                  </p>
                ) : null}
              </div>

              {attendance === "yes" && events.length > 0 ? (
                <div className="rounded-xl border border-[#D8C49B]/80 bg-[#FAF7F2] px-4 py-3">
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#342522]">
                    <input
                      type="checkbox"
                      checked={autoAddGoogleCal}
                      onChange={(e) => setAutoAddGoogleCal(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#3B4A2F]"
                    />
                    <span>
                      <strong>Open Google Calendar automatically</strong> after I submit my RSVP so I can save my selected celebrations in one tap.
                    </span>
                  </label>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#682536] px-6 py-3 text-sm font-medium text-[#FFF9F2] shadow-xs transition-colors hover:bg-[#4B1926] disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {isSubmitting ? "Saving your RSVP..." : "Submit RSVP"}
              </button>
            </form>
          )}
        </SectionReveal>
      </div>
    </section>
  );
}
