"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Play, X } from "lucide-react";
import { motion } from "motion/react";
import type { StoryEntry } from "@/types/wedding";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";
import { shynEase, shynMotion, shynViewportOnce } from "./animations/motion-presets";
import { SectionReveal } from "./animations/SectionReveal";
import { ImageReveal } from "./animations/ImageReveal";
import { RestingButterfly } from "./GardenAtmosphere";

export function StoryTimeline({
  storyIntro,
  storyEntries,
  storyVideoUrl,
  storyVideoPosterUrl,
}: {
  storyIntro?: string | null;
  storyEntries: StoryEntry[];
  storyVideoUrl?: string | null;
  storyVideoPosterUrl?: string | null;
}) {
  const { shouldAnimate, level } = useShynMotionPreference();
  const videoDialogRef = useRef<HTMLDialogElement>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  if (!storyIntro && storyEntries.length === 0) return null;

  return (
    <section
      id="story"
      className="border-b border-[#E7D9C9]/70 bg-transparent py-9 sm:py-14"
    >
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6">
        <SectionReveal className="mx-auto max-w-2xl text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#81746C]">
            How It All Began
          </p>
          <h2
            className="mt-1 pt-1 text-4xl font-normal leading-[1.18] text-[#342522] sm:text-5xl"
            style={{ fontFamily: "var(--font-script)" }}
          >
            <span className="relative inline-block">
              Our Story
              <RestingButterfly
                tone="blush"
                size="sm"
                className="-top-3 -right-7 rotate-12"
              />
            </span>
          </h2>
          {storyIntro ? (
            <p className="mt-2 text-xs leading-relaxed text-[#6E625B] sm:text-sm">
              {storyIntro}
            </p>
          ) : null}
        </SectionReveal>

        {storyVideoUrl ? (
          <div className="mx-auto mt-6 max-w-lg">
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-[#E7D9C9] bg-[#FAF7F2]">
              <Image
                src={storyVideoPosterUrl || "/illustrations/wc-couple-arch.jpg"}
                alt="Couple story film preview"
                fill
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setVideoOpen(true);
                  videoDialogRef.current?.showModal();
                }}
                aria-label="Play Our Story video"
                className="absolute inset-0 flex items-center justify-center bg-[#342522]/30 text-[#FFF9F2] hover:bg-[#342522]/45"
              >
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#682536] shadow-lg transition-transform hover:scale-105">
                  <Play className="ml-1 h-6 w-6 fill-current" aria-hidden="true" />
                </span>
              </button>
            </div>
            <dialog
              ref={videoDialogRef}
              aria-label="Our Story video player"
              onClose={() => setVideoOpen(false)}
              onClick={(e) => {
                if (e.target === videoDialogRef.current) videoDialogRef.current.close();
              }}
              className="m-auto w-[min(92vw,48rem)] rounded-2xl border border-[#E7D9C9] bg-[#1E1412] p-3 text-[#FFF9F2]"
            >
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-sm font-medium">Our Story</span>
                <button
                  type="button"
                  onClick={() => videoDialogRef.current?.close()}
                  aria-label="Close video"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full hover:bg-white/10"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              {videoOpen ? (
                <video
                  controls
                  playsInline
                  poster={storyVideoPosterUrl || undefined}
                  className="aspect-video w-full rounded-xl bg-black"
                >
                  <source src={storyVideoUrl} />
                </video>
              ) : null}
            </dialog>
          </div>
        ) : null}

        {storyEntries.length > 0 ? (
          <div className="relative mt-7">
            {/* Desktop connecting antique-gold timeline line */}
            <motion.div
              aria-hidden="true"
              initial={shouldAnimate ? { scaleX: 0 } : false}
              whileInView={{ scaleX: 1 }}
              viewport={shynViewportOnce}
              transition={{ duration: 0.75, ease: shynEase }}
              style={{ transformOrigin: "left center" }}
              className="pointer-events-none hidden md:block absolute top-2.5 right-16 left-16 h-px bg-gradient-to-r from-[#D8C49B]/30 via-[#B4935A]/60 to-[#D8C49B]/30"
            />

            {/* Compact horizontal swipe strip on mobile, 3-col storybook on desktop */}
            <div className="flex gap-3.5 overflow-x-auto pb-2 snap-x snap-mandatory md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0">
              {storyEntries.map((entry, idx) => (
                <motion.article
                  key={entry.id}
                  initial={
                    !shouldAnimate
                      ? false
                      : level === "reduced"
                        ? { opacity: 0 }
                        : { opacity: 0, y: 18 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={shynViewportOnce}
                  transition={{
                    duration: level === "reduced" ? shynMotion.fast : shynMotion.standard,
                    delay: level === "reduced" ? 0 : idx * 0.1,
                    ease: shynEase,
                  }}
                  className="relative flex w-[76vw] max-w-[290px] shrink-0 snap-center flex-col items-center rounded-2xl border border-[#E7D9C9]/75 bg-[#FFFDF9] p-4 pt-5 text-center shadow-2xs md:mt-5 md:w-auto md:max-w-none"
                >
                  {/* Timeline milestone node dot */}
                  <motion.span
                    aria-hidden="true"
                    initial={shouldAnimate ? { scale: 0 } : false}
                    whileInView={{ scale: 1 }}
                    viewport={shynViewportOnce}
                    transition={{ duration: 0.35, delay: idx * 0.1 + 0.15, ease: shynEase }}
                    className="hidden md:flex absolute -top-[19px] h-3.5 w-3.5 items-center justify-center rounded-full border border-[#B4935A] bg-[#FAF7F2]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#682536]" />
                  </motion.span>

                  <ImageReveal delay={idx * 0.06} className="w-full max-w-[200px]">
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <Image
                        src={entry.imageUrl || "/illustrations/wc-dining-table.jpg"}
                        alt={entry.imageAlt || entry.title}
                        fill
                        sizes="220px"
                        className="object-contain shyn-wc-art"
                      />
                    </div>
                  </ImageReveal>

                  <span className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B4935A]">
                    {entry.eventDateLabel}
                  </span>
                  <h3
                    className="mt-1 text-xl font-medium text-[#682536]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {entry.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6E625B]">
                    {entry.body}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
