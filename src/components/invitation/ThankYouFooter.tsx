"use client";

import Link from "next/link";
import { Share2, CalendarPlus, Lock } from "lucide-react";
import { motion } from "motion/react";
import type { PublicWeddingData } from "@/types/wedding";
import { buildGoogleCalendarBundleUrl } from "@/lib/calendar/google";
import { BotanicalVineDivider } from "./BotanicalSway";
import { CoupleMonogramCrest } from "./EnvelopeIntro";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";
import { shynEase, shynMotion, shynViewportOnce } from "./animations/motion-presets";

export function ThankYouFooter({ wedding }: { wedding: PublicWeddingData }) {
  const { shouldAnimate, level } = useShynMotionPreference();
  const appUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "";

  const invitationUrl = `${appUrl}/w/${wedding.slug}`;
  const whatsappText = encodeURIComponent(
    `You are warmly invited to celebrate the wedding of ${wedding.displayTitle}. View the invitation, schedule, venue directions, and RSVP here: ${invitationUrl}`
  );
  const googleCalUrl = buildGoogleCalendarBundleUrl({
    coupleTitle: wedding.displayTitle,
    events: wedding.events,
  });

  return (
    <footer className="bg-[#FAF7F2] pt-14 pb-12 sm:pt-20">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <motion.div
          initial={
            !shouldAnimate
              ? false
              : level === "reduced"
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.92 }
          }
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={shynViewportOnce}
          transition={{ duration: shynMotion.standard, ease: shynEase }}
          className="mb-4 flex justify-center"
        >
          <CoupleMonogramCrest
            initials={`${wedding.coupleNameOne.trim().charAt(0).toUpperCase() || "S"} & ${wedding.coupleNameTwo.trim().charAt(0).toUpperCase() || "M"}`}
            size="md"
          />
        </motion.div>

        <motion.div
          initial={
            !shouldAnimate
              ? false
              : level === "reduced"
                ? { opacity: 0 }
                : { opacity: 0, y: 12 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={shynViewportOnce}
          transition={{ duration: shynMotion.standard, delay: 0.08, ease: shynEase }}
        >
          <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#81746C]">
            With Love &amp; Gratitude
          </p>
          <h2
            className="mt-2 pt-1 text-4xl font-normal leading-[1.18] text-[#342522] sm:text-5xl"
            style={{ fontFamily: "var(--font-script)" }}
          >
            {wedding.displayTitle}
          </h2>
          <BotanicalVineDivider />
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#6E625B] sm:text-base">
            {wedding.closingMessage}
          </p>
        </motion.div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href={`https://wa.me/?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#3B4A2F] px-6 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#FFFDF9] transition-transform duration-150 hover:bg-[#2C3823] active:scale-[0.98]"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            Share Invitation on WhatsApp
          </a>

          <a
            href={googleCalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#3B4A2F]/40 bg-[#FFFDF9] px-5 py-2 text-xs font-medium text-[#3B4A2F] transition-colors hover:bg-[#3B4A2F] hover:text-[#FFFDF9]"
          >
            <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
            Add to Google Calendar
          </a>

          {wedding.memoriesEnabled ? (
            <Link
              href={`/w/${wedding.slug}/memories`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#682536]/30 bg-[#FFFDF9] px-5 py-2 text-xs font-medium text-[#682536] transition-colors hover:bg-[#682536] hover:text-[#FFFDF9]"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Memories Vault
            </Link>
          ) : null}
        </div>

        <div className="mt-14 border-t border-[#E7D9C9] pt-8">
          <p
            className="text-lg font-medium tracking-[0.22em] text-[#682536] uppercase"
            style={{ fontFamily: "var(--font-display)" }}
          >
            SHYN MEMORIES
          </p>
          <p className="mt-1 text-[11px] uppercase tracking-[0.28em] text-[#81746C]">
            Capture • Create • Preserve
          </p>
          <p className="mt-3 text-xs text-[#6E625B]">
            Crafted by SHYN Creative Agency •{" "}
            <Link href="/client" className="underline decoration-[#D8C49B] hover:text-[#682536]">
              Couple Portal
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
