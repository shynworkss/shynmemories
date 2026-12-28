"use client";

import Image from "next/image";
import { useState } from "react";
import { MapPin, Navigation, Copy, Check, Car, Info, Phone } from "lucide-react";
import { motion } from "motion/react";
import type { VenueRecord } from "@/types/wedding";
import {
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  formatVenueFullAddress,
} from "@/lib/maps/directions";
import { BotanicalVineDivider } from "@/components/invitation/BotanicalSway";
import { RestingButterfly } from "@/components/invitation/GardenAtmosphere";
import { SectionReveal } from "@/components/invitation/animations/SectionReveal";
import { shynEase, shynViewportOnce } from "@/components/invitation/animations/motion-presets";
import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";

function CopyAddressButton({ address }: { address: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2500);
    } catch {
      setStatus("failed");
      window.setTimeout(() => setStatus("idle"), 2500);
    }
  };

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D8C49B] bg-[#FFF9F2] px-5 py-2 text-sm font-medium text-[#342522] transition-colors hover:border-[#B4935A]"
      >
        {status === "copied" ? (
          <Check className="h-4 w-4 text-[#5E7354]" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4 text-[#B4935A]" aria-hidden="true" />
        )}
        {status === "copied" ? "Address Copied" : "Copy Address"}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {status === "copied"
          ? "Venue address copied to clipboard."
          : status === "failed"
            ? "Could not access clipboard. Please copy the address manually."
            : ""}
      </span>
    </div>
  );
}

export function VenueSection({ venues }: { venues: VenueRecord[] }) {
  const { shouldAnimate, level } = useShynMotionPreference();
  if (venues.length === 0) return null;

  // Deduplicate venues that share the same street address + city so guests don't see duplicate map cards
  const uniqueVenues: Array<VenueRecord & { additionalSpaces?: VenueRecord[] }> = [];
  for (const venue of venues) {
    const match = uniqueVenues.find(
      (u) =>
        u.city.toLowerCase() === venue.city.toLowerCase() &&
        u.addressLine.split(",")[0].trim().toLowerCase() ===
          venue.addressLine.split(",")[0].trim().toLowerCase()
    );
    if (match) {
      match.additionalSpaces = [...(match.additionalSpaces || []), venue];
    } else {
      uniqueVenues.push({ ...venue });
    }
  }

  return (
    <section id="venue" className="border-b border-[#E7D9C9]/70 bg-transparent py-10 sm:py-16">
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6">
        <SectionReveal className="mx-auto max-w-2xl text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#81746C]">
            Plan Your Arrival
          </p>
          <h2
            className="mt-1 pt-1 text-4xl font-normal leading-[1.18] text-[#342522] sm:text-5xl"
            style={{ fontFamily: "var(--font-script)" }}
          >
            Venue &amp; Directions
          </h2>
          <BotanicalVineDivider />
        </SectionReveal>

        <div className="mt-6 space-y-6">
          {uniqueVenues.map((venue) => {
            const fullAddress = formatVenueFullAddress(venue);
            const directionsUrl = buildGoogleMapsDirectionsUrl(venue);
            const embedUrl = buildGoogleMapsEmbedUrl(venue);

            return (
              <motion.article
                key={venue.id}
                initial={
                  !shouldAnimate
                    ? false
                    : level === "reduced"
                      ? { opacity: 0 }
                      : { opacity: 0, y: 18 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={shynViewportOnce}
                transition={{ duration: 0.55, ease: shynEase }}
                className="relative z-10 rounded-3xl border border-[#E7D9C9] bg-[#FFFDF9] shadow-xs"
              >
                <RestingButterfly
                  tone="sage"
                  size="md"
                  className="-top-4 right-6 rotate-12"
                />
                <div className="grid overflow-hidden rounded-3xl md:grid-cols-12">
                  <div className="p-5 sm:p-7 md:col-span-6">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#B4935A]">
                      <motion.span
                        initial={shouldAnimate ? { scale: 0.9 } : false}
                        whileInView={shouldAnimate ? { scale: [1, 1.24, 1] } : undefined}
                        viewport={shynViewportOnce}
                        transition={{ duration: 0.65, ease: shynEase }}
                        className="inline-flex"
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      </motion.span>
                      Venue
                    </div>
                    <h3
                      className="mt-1.5 text-2xl font-medium text-[#682536] sm:text-3xl"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {venue.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#342522] sm:text-sm">
                      {fullAddress}
                    </p>

                    {venue.additionalSpaces && venue.additionalSpaces.length > 0 ? (
                      <div className="mt-3 rounded-xl bg-[#FAF7F2] px-3 py-2 text-[11px] text-[#6E625B]">
                        <strong className="text-[#342522]">Celebration Wings:</strong>{" "}
                        {venue.additionalSpaces.map((s) => s.name).join(" • ")}
                        {venue.additionalSpaces[0]?.arrivalNotes
                          ? ` — ${venue.additionalSpaces[0].arrivalNotes}`
                          : ""}
                      </div>
                    ) : null}

                    <div className="mt-4 space-y-2 text-xs text-[#6E625B]">
                      {venue.parkingNotes ? (
                        <p className="flex items-start gap-2">
                          <Car className="mt-0.5 h-4 w-4 shrink-0 text-[#B4935A]" aria-hidden="true" />
                          <span>{venue.parkingNotes}</span>
                        </p>
                      ) : null}
                      {venue.arrivalNotes ? (
                        <p className="flex items-start gap-2">
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B4935A]" aria-hidden="true" />
                          <span>{venue.arrivalNotes}</span>
                        </p>
                      ) : null}
                      {venue.contactPhone ? (
                        <p className="flex items-start gap-2">
                          <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#B4935A]" aria-hidden="true" />
                          <a
                            href={`tel:${venue.contactPhone}`}
                            className="underline decoration-[#D8C49B] hover:text-[#682536]"
                          >
                            {venue.contactPhone}
                          </a>
                        </p>
                      ) : null}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2.5">
                      <a
                        href={directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#3B4A2F] px-5 py-2 text-xs font-medium uppercase tracking-wider text-[#FFFDF9] transition-colors hover:bg-[#2C3823]"
                      >
                        <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                        Get Directions
                      </a>
                      <CopyAddressButton address={`${venue.name}, ${fullAddress}`} />
                    </div>

                    {venue.transitNote || venue.weatherNote ? (
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#E7D9C9]/70 pt-3 text-[11px] text-[#6E625B]">
                        {venue.transitNote ? (
                          <span>
                            Transit:{" "}
                            <strong className="font-medium text-[#342522]">
                              {venue.transitNote}
                            </strong>
                          </span>
                        ) : null}
                        {venue.transitNote && venue.weatherNote ? (
                          <span aria-hidden="true" className="text-[#D8C49B]">•</span>
                        ) : null}
                        {venue.weatherNote ? (
                          <span>
                            Climate:{" "}
                            <strong className="font-medium text-[#342522]">
                              {venue.weatherNote}
                            </strong>
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>

                  {/* Map embed when API key is configured; architectural venue preview card otherwise */}
                  <div className="border-t border-[#E7D9C9] bg-[#FAF7F2] md:col-span-6 md:border-t-0 md:border-l">
                    {embedUrl ? (
                      <iframe
                        title={`Map showing ${venue.name}`}
                        src={embedUrl}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="h-56 w-full border-0 md:h-full md:min-h-[280px]"
                        allowFullScreen
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center p-5 text-center">
                        <Image
                          src="/illustrations/palace-bengaluru.svg"
                          alt={`Architectural illustration for ${venue.name}`}
                          width={520}
                          height={220}
                          className="h-auto w-full max-w-sm shyn-wc-art"
                        />
                        <p className="mt-2 text-[11px] text-[#6E625B]">
                          Tap <strong>Get Directions</strong> to open turn-by-turn navigation in Google Maps.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
