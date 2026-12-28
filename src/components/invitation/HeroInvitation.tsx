"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { PublicWeddingData } from "@/types/wedding";
import { CountdownTimer } from "./CountdownTimer";
import { BotanicalBranch } from "./BotanicalSway";

function formatHeroDate(iso: string, timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: timezone || "Asia/Kolkata",
    })
      .format(new Date(iso))
      .toUpperCase();
  } catch {
    return iso.slice(0, 10);
  }
}

export function HeroInvitation({
  wedding,
  guestName,
}: {
  wedding: PublicWeddingData;
  guestName?: string | null;
}) {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const animated = !prefersReduced && wedding.themeConfig.animationIntensity !== "reduced";

  const archY = useTransform(scrollYProgress, [0, 1], [0, animated ? 24 : 0]);
  const archScale = useTransform(scrollYProgress, [0, 1], [1, animated ? 0.97 : 1]);
  const leftBranchX = useTransform(scrollYProgress, [0, 1], [0, animated ? -18 : 0]);
  const rightBranchX = useTransform(scrollYProgress, [0, 1], [0, animated ? 18 : 0]);

  const primaryVenue = wedding.venues[0];
  const formattedDate = formatHeroDate(wedding.weddingDate, wedding.timezone);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative overflow-hidden border-b border-[#E7D9C9]/70 bg-[#FAF7F2] pt-2 pb-10 sm:pt-6 sm:pb-14"
    >
      {/* Delicate swaying watercolor botanical sprigs */}
      <motion.div
        style={{ x: leftBranchX }}
        className="pointer-events-none absolute top-4 -left-7 h-32 w-28 opacity-50 sm:top-6 sm:-left-4 sm:h-48 sm:w-40"
      >
        <BotanicalBranch side="left" variant="olive" className="h-full w-full" />
      </motion.div>

      <motion.div
        style={{ x: rightBranchX }}
        className="pointer-events-none absolute top-6 -right-7 h-32 w-28 opacity-50 sm:top-8 sm:-right-4 sm:h-48 sm:w-40"
      >
        <BotanicalBranch side="right" variant="lavender" className="h-full w-full" />
      </motion.div>

      {animated ? (
        <div
          aria-hidden="true"
          data-motion-decorative="true"
          className="pointer-events-none absolute inset-x-0 top-6 mx-auto max-w-3xl overflow-hidden"
        >
          <span
            className="shyn-petal-float absolute left-[18%] top-2 h-2 w-3.5 rounded-full bg-[#D8C49B]/60"
            style={{ animationDelay: "0s" }}
          />
          <span
            className="shyn-petal-float absolute right-[20%] top-8 h-2 w-3 rounded-full bg-[#E3B6A9]/60"
            style={{ animationDelay: "3.2s" }}
          />
        </div>
      ) : null}

      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
        <motion.div
          style={{ y: archY, scale: archScale }}
          initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className={`mx-auto w-full max-w-[220px] sm:max-w-[340px] ${
            animated ? "shyn-bouquet-breathe" : ""
          }`}
        >
          <Image
            src={wedding.illustrationUrl || "/illustrations/wc-couple-arch.jpg"}
            alt={wedding.illustrationAlt}
            width={640}
            height={820}
            priority
            className="h-auto w-full shyn-wc-art"
          />
        </motion.div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
          className="mt-1"
        >
          {guestName ? (
            <p
              className="mb-1 text-base italic text-[#682536] sm:text-lg"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Warmly inviting {guestName}
            </p>
          ) : null}

          <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#6E625B] sm:text-[11px]">
            {wedding.invitationLine}
          </p>

          <h1
            className="mt-1 pt-1 text-5xl font-normal leading-[1.15] text-[#342522] sm:text-7xl"
            style={{ fontFamily: "var(--font-script)" }}
          >
            {wedding.coupleNameOne}{" "}
            <span className="text-[#682536]">&amp;</span>{" "}
            {wedding.coupleNameTwo}
          </h1>

          <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#342522] sm:text-xs">
            {formattedDate}
            {primaryVenue ? ` • ${primaryVenue.city.toUpperCase()}` : ""}
          </p>
          {primaryVenue ? (
            <p className="mt-0.5 text-[11px] text-[#6E625B] sm:text-xs">
              {primaryVenue.name}
            </p>
          ) : null}

          {wedding.themeConfig.showCountdown ? (
            <div className="mt-3.5">
              <CountdownTimer
                targetIso={wedding.weddingDate}
                completedMessage={wedding.themeConfig.countdownCompletedMessage}
              />
            </div>
          ) : null}

          <div
            id="hero-actions"
            className="mt-4 flex items-center justify-center gap-2.5 sm:mt-5"
          >
            <a
              href="#rsvp"
              className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#3B4A2F] px-6 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#FFFDF9] shadow-xs transition-colors hover:bg-[#2C3823]"
            >
              Kindly RSVP
            </a>
            <a
              href="#celebrations"
              className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#342522]/25 bg-transparent px-5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#342522] transition-colors hover:border-[#682536] hover:text-[#682536]"
            >
              Celebrations
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
