"use client";

import Image from "next/image";
import { MapPin, Phone } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ConciergeService, StayOption } from "@/types/wedding";
import { BotanicalBranch } from "@/components/invitation/BotanicalSway";

export function GuestConciergeSection({
  stayOptions = [],
  conciergeServices = [],
}: {
  stayOptions?: StayOption[];
  conciergeServices?: ConciergeService[];
}) {
  const prefersReduced = useReducedMotion();
  const salonServices = conciergeServices.filter((s) => s.category === "salon");
  const makeupServices = conciergeServices.filter((s) => s.category === "makeup");

  if (stayOptions.length === 0 && conciergeServices.length === 0) return null;

  return (
    <section className="relative overflow-hidden border-b border-[#E7D9C9]/70 bg-[#FAF7F2] py-10 sm:py-16">
      <BotanicalBranch
        side="left"
        variant="olive"
        className="absolute top-6 -left-6 h-28 w-24 opacity-40"
      />
      <div className="mx-auto max-w-4xl space-y-12 px-4 sm:px-6 sm:space-y-16">
        {/* Where to Stay */}
        {stayOptions.length > 0 ? (
          <motion.div
            id="stay"
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="text-center"
          >
            <div className="mx-auto w-full max-w-[240px] sm:max-w-[310px]">
              <Image
                src="/illustrations/wc-stay-cottage.jpg"
                alt="Watercolor illustration of a boutique guest stay cottage"
                width={620}
                height={440}
                className="h-auto w-full shyn-wc-art"
              />
            </div>

            <h2
              className="mt-2 text-4xl font-normal text-[#342522] sm:text-5xl"
              style={{ fontFamily: "var(--font-script)" }}
            >
              Where to stay
            </h2>
            <p className="mt-1 text-xs text-[#6E625B]">
              Special guest rates have been arranged at the following nearby stays.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
              {stayOptions.map((stay) => {
                const mapHref =
                  stay.bookingUrl ||
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stay.name)}`;
                return (
                  <article
                    key={stay.id}
                    className="rounded-2xl border border-[#E7D9C9]/60 bg-[#FFFDF9]/70 px-4 py-3 text-center sm:border-0 sm:bg-transparent sm:p-0"
                  >
                    <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#342522]">
                      {stay.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#6E625B]">
                      {stay.distanceNote}
                    </p>
                    {stay.rateNote ? (
                      <p className="mt-0.5 text-xs font-medium text-[#682536]">
                        {stay.rateNote}
                      </p>
                    ) : null}
                    {stay.bookingNote ? (
                      <p className="text-[11px] text-[#81746C]">{stay.bookingNote}</p>
                    ) : null}
                    <a
                      href={mapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#D8C49B] bg-[#FFFDF9] px-3 py-1 text-[11px] font-medium text-[#682536] transition-colors hover:border-[#682536]"
                    >
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      {stay.bookingUrl ? "Reserve Stay" : "View Stay Map"}
                    </a>
                  </article>
                );
              })}
            </div>
          </motion.div>
        ) : null}

        {/* Salon & Makeup Services */}
        {salonServices.length > 0 || makeupServices.length > 0 ? (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="space-y-10 border-t border-[#E7D9C9]/70 pt-10"
          >
            {salonServices.length > 0 ? (
              <div className="grid grid-cols-12 items-center gap-3 sm:gap-8">
                <div className="col-span-6 mx-auto w-full max-w-[300px] sm:col-span-7">
                  <Image
                    src="/illustrations/wc-salon-prep.jpg"
                    alt="Watercolor illustration of boutique bridal salon mirrors and chairs"
                    width={640}
                    height={460}
                    className="h-auto w-full shyn-wc-art"
                  />
                </div>
                <div className="col-span-6 text-center sm:col-span-5">
                  <h2
                    className="text-3xl font-normal text-[#342522] sm:text-5xl"
                    style={{ fontFamily: "var(--font-script)" }}
                  >
                    Salon Services
                  </h2>
                  <div className="mt-3 space-y-3 sm:mt-4 sm:space-y-4">
                    {salonServices.map((item) => (
                      <div key={item.id}>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#342522] sm:text-xs">
                          {item.name}
                        </p>
                        {item.detailLine ? (
                          <p className="mt-0.5 text-[10px] text-[#6E625B] sm:text-[11px]">
                            {item.detailLine}
                          </p>
                        ) : null}
                        {item.contactPhone ? (
                          <p className="mt-0.5">
                            <a
                              href={`tel:${item.contactPhone.replace(/[^+\d]/g, "")}`}
                              className="inline-flex items-center gap-1 text-[10px] font-medium text-[#682536] underline decoration-[#D8C49B] underline-offset-2 sm:text-[11px]"
                            >
                              <Phone className="h-3 w-3" aria-hidden="true" />
                              {item.contactPhone}
                            </a>
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {makeupServices.length > 0 ? (
              <div className="text-center">
                <h2
                  className="text-3xl font-normal text-[#342522] sm:text-5xl"
                  style={{ fontFamily: "var(--font-script)" }}
                >
                  Make up Services
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
                  {makeupServices.map((item) => (
                    <div key={item.id} className="space-y-0.5">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#342522]">
                        {item.name}
                      </p>
                      {item.detailLine ? (
                        <p className="text-[11px] text-[#6E625B]">{item.detailLine}</p>
                      ) : null}
                      {item.contactPhone ? (
                        <p className="mt-0.5">
                          <a
                            href={`tel:${item.contactPhone.replace(/[^+\d]/g, "")}`}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#682536] underline decoration-[#D8C49B] underline-offset-2"
                          >
                            <Phone className="h-3 w-3" aria-hidden="true" />
                            {item.contactPhone}
                          </a>
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}
