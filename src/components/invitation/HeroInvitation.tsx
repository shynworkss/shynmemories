"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useTransform } from "motion/react";
import type { PublicWeddingData } from "@/types/wedding";
import { CountdownTimer } from "./CountdownTimer";
import { BotanicalBranch } from "./BotanicalSway";
import { FlyingBirds } from "./animations/FlyingBirds";
import { FloatingPetals } from "./animations/FloatingPetals";
import { RestingButterfly, RestingLeaf } from "./GardenAtmosphere";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";
import { shynEase } from "./animations/motion-presets";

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
  const { shouldAnimate, allowContinuous, level } = useShynMotionPreference(
    wedding.themeConfig.animationIntensity
  );
  const [landingBloom, setLandingBloom] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onReveal = () => setLandingBloom(true);
    window.addEventListener("shyn-intro-revealing", onReveal, { once: true });
    return () => window.removeEventListener("shyn-intro-revealing", onReveal);
  }, []);
  const heroInView = useInView(sectionRef, { amount: 0.1 });
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const parallaxActive = shouldAnimate && level === "full";
  const archY = useTransform(scrollYProgress, [0, 1], [0, parallaxActive ? 22 : 0]);
  const archScale = useTransform(scrollYProgress, [0, 1], [1, parallaxActive ? 0.975 : 1]);
  const leftBranchX = useTransform(scrollYProgress, [0, 1], [0, parallaxActive ? -16 : 0]);
  const rightBranchX = useTransform(scrollYProgress, [0, 1], [0, parallaxActive ? 16 : 0]);

  const primaryVenue = wedding.venues[0];
  const formattedDate = formatHeroDate(wedding.weddingDate, wedding.timezone);

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative overflow-hidden border-b border-[#E7D9C9]/70 bg-transparent pt-2 pb-10 sm:pt-6 sm:pb-14"
    >
      {/* Parallax-only outer wrappers separated from child CSS sway (zero transform conflict) */}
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

      {/* Atmospheric watercolor birds & falling petals (pauses offscreen or Calm Mode on) */}
      <FlyingBirds active={heroInView} />
      <FloatingPetals
        variant="hero"
        active={heroInView}
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-72 max-w-4xl"
      />

      <motion.div
        initial={false}
        animate={shouldAnimate && landingBloom ? { scale: [0.98, 1] } : { scale: 1 }}
        transition={{ duration: shouldAnimate ? 0.72 : 0.1, ease: shynEase }}
        className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6"
      >
        {/* Scroll parallax outer container -> distinct CSS breathe child container */}
        <motion.div
          style={{ y: archY, scale: archScale }}
          initial={shouldAnimate ? { opacity: 0, scale: 0.96 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: shouldAnimate ? 0.65 : 0.1, ease: shynEase }}
          className="mx-auto w-full max-w-[220px] sm:max-w-[340px]"
        >
          <div className={allowContinuous && heroInView ? "shyn-bouquet-breathe" : ""}>
            <Image
              src={wedding.illustrationUrl || "/illustrations/wc-couple-arch.jpg"}
              alt={wedding.illustrationAlt}
              width={640}
              height={820}
              priority
              className="h-auto w-full shyn-wc-art"
            />
          </div>
        </motion.div>

        <div className="mt-1">
          {guestName ? (
            <motion.p
              initial={shouldAnimate ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: shynEase }}
              className="mb-1 text-base italic text-[#682536] sm:text-lg"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Warmly inviting {guestName}
            </motion.p>
          ) : null}

          <motion.p
            initial={shouldAnimate ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: shynEase }}
            className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#6E625B] sm:text-[11px]"
          >
            {wedding.invitationLine}
          </motion.p>

          <motion.h1
            initial={shouldAnimate ? { opacity: 0, y: 12 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.62, delay: 0.18, ease: shynEase }}
            className="mt-1 pt-1 text-5xl font-normal leading-[1.15] text-[#342522] sm:text-7xl"
            style={{ fontFamily: "var(--font-script)" }}
          >
            <span className="relative inline-block">
              <RestingLeaf
                size="sm"
                className="bottom-1 -left-5 -rotate-12 sm:-left-7"
              />
              {wedding.coupleNameOne}{" "}
              <span className="text-[#682536]">&amp;</span>{" "}
              {wedding.coupleNameTwo}
              <RestingButterfly
                tone="blush"
                size="md"
                className="-top-4 -right-6 rotate-12 sm:-top-5 sm:-right-9"
              />
            </span>
          </motion.h1>

          <motion.div
            initial={shouldAnimate ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.28, ease: shynEase }}
          >
            <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#342522] sm:text-xs">
              {formattedDate}
              {primaryVenue ? ` • ${primaryVenue.city.toUpperCase()}` : ""}
            </p>
            {primaryVenue ? (
              <p className="mt-0.5 text-[11px] text-[#6E625B] sm:text-xs">
                {primaryVenue.name}
              </p>
            ) : null}
          </motion.div>

          {wedding.themeConfig.showCountdown ? (
            <motion.div
              initial={shouldAnimate ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.36, ease: shynEase }}
              className="mt-3.5"
            >
              <CountdownTimer
                targetIso={wedding.weddingDate}
                completedMessage={wedding.themeConfig.countdownCompletedMessage}
              />
            </motion.div>
          ) : null}

          <motion.div
            id="hero-actions"
            initial={shouldAnimate ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.44, ease: shynEase }}
            className="mt-4 flex items-center justify-center gap-2.5 sm:mt-5"
          >
            <a
              href="#rsvp"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#3B4A2F] px-6 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#FFFDF9] shadow-xs transition-transform duration-150 hover:bg-[#2C3823] active:scale-[0.98]"
            >
              Kindly RSVP
            </a>
            <a
              href="#celebrations"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#342522]/25 bg-transparent px-5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#342522] transition-transform duration-150 hover:border-[#682536] hover:text-[#682536] active:scale-[0.98]"
            >
              Celebrations
            </a>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
