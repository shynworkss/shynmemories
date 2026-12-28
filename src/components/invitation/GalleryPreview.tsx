"use client";

import Image from "next/image";
import Link from "next/link";
import { Lock, ArrowRight, Images } from "lucide-react";
import type { MediaItem } from "@/types/wedding";
import { BotanicalVineDivider } from "./BotanicalSway";
import { SectionReveal } from "./animations/SectionReveal";
import { StaggerGroup, StaggerItem } from "./animations/StaggerGroup";
import { ImageReveal } from "./animations/ImageReveal";

export function GalleryPreview({
  weddingSlug,
  coupleTitle,
  memoriesEnabled,
  previewItems,
}: {
  weddingSlug: string;
  coupleTitle: string;
  memoriesEnabled: boolean;
  previewItems: MediaItem[];
}) {
  if (!memoriesEnabled && previewItems.length === 0) return null;

  return (
    <section
      id="gallery-preview"
      className="border-b border-[#E7D9C9]/70 bg-transparent py-10 sm:py-16"
    >
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6">
        <SectionReveal className="mx-auto max-w-2xl text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#81746C]">
            Digital Keepsake Album
          </p>
          <h2
            className="mt-1 pt-1 text-4xl font-normal leading-[1.18] text-[#342522] sm:text-5xl"
            style={{ fontFamily: "var(--font-script)" }}
          >
            Wedding Memories
          </h2>
          <BotanicalVineDivider />
          <p className="text-xs leading-relaxed text-[#6E625B] sm:text-sm">
            {previewItems.length > 0
              ? `Explore curated moments from ${coupleTitle}'s celebrations in the protected Memories space.`
              : `After the celebrations conclude, curated photographs, reels, and cinematic films will appear here in ${coupleTitle}'s private Memories album.`}
          </p>
        </SectionReveal>

        {previewItems.length > 0 ? (
          <StaggerGroup
            stagger={0.08}
            className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5"
          >
            {previewItems.slice(0, 6).map((item, idx) => (
              <StaggerItem key={item.id}>
                <ImageReveal delay={idx * 0.04}>
                  <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#E7D9C9] bg-[#FFFDF9] transition-[border-color,box-shadow] duration-300 md:hover:border-[#B4935A] md:hover:shadow-md">
                    <Image
                      src={item.thumbnailUrl}
                      alt={item.altText}
                      fill
                      sizes="(max-width: 640px) 46vw, 310px"
                      className="object-cover transition-transform duration-500 ease-out md:group-hover:scale-[1.04]"
                    />
                  </div>
                </ImageReveal>
              </StaggerItem>
            ))}
          </StaggerGroup>
        ) : (
          <SectionReveal className="mx-auto mt-8 flex max-w-md flex-col items-center rounded-2xl border border-dashed border-[#D8C49B] bg-[#FFFDF9]/75 p-8 text-center">
            <Images className="h-8 w-8 text-[#B4935A]" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-[#342522]">
              Memories will appear here after the wedding
            </p>
            <p className="mt-1 text-xs text-[#6E625B]">
              Guests with an access passcode will be able to browse and download approved albums.
            </p>
          </SectionReveal>
        )}

        {memoriesEnabled ? (
          <div className="mt-8 flex justify-center">
            <Link
              href={`/w/${weddingSlug}/memories`}
              className="group/btn inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#3B4A2F] px-7 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFDF9] shadow-xs transition-colors hover:bg-[#2C3823]"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View All Memories</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 md:group-hover/btn:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
