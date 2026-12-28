"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Play, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { StoryEntry } from "@/types/wedding";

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
  const prefersReduced = useReducedMotion();
  const videoDialogRef = useRef<HTMLDialogElement>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  if (!storyIntro && storyEntries.length === 0) return null;

  return (
    <section
      id="story"
      className="border-b border-[#E7D9C9]/70 bg-[#FAF7F2] py-9 sm:py-14"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#81746C]">
            How It All Began
          </p>
          <h2
            className="mt-1 text-4xl font-normal text-[#342522] sm:text-5xl"
            style={{ fontFamily: "var(--font-script)" }}
          >
            Our Story
          </h2>
          {storyIntro ? (
            <p className="mt-2 text-xs leading-relaxed text-[#6E625B] sm:text-sm">
              {storyIntro}
            </p>
          ) : null}
        </div>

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
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#682536] shadow-lg">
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

        {/* Compact horizontal swipe strip on mobile so 3 chapters take 1 screen height, 3-col on desktop */}
        {storyEntries.length > 0 ? (
          <div className="mt-6 flex gap-3.5 overflow-x-auto pb-2 snap-x snap-mandatory md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0">
            {storyEntries.map((entry, idx) => (
              <motion.article
                key={entry.id}
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className="flex w-[76vw] max-w-[290px] shrink-0 snap-center flex-col items-center rounded-2xl border border-[#E7D9C9]/70 bg-[#FFFDF9] p-4 text-center md:w-auto md:max-w-none"
              >
                <div className="relative aspect-[4/3] w-full max-w-[200px] overflow-hidden">
                  <Image
                    src={entry.imageUrl || "/illustrations/wc-dining-table.jpg"}
                    alt={entry.imageAlt || entry.title}
                    fill
                    sizes="220px"
                    className="object-contain shyn-wc-art"
                  />
                </div>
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
        ) : null}
      </div>
    </section>
  );
}
