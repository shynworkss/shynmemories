"use client";

import { useState } from "react";
import type { RsvpConfig, WeddingEvent } from "@/types/wedding";
import { RsvpForm } from "@/components/forms/RsvpForm";
import { BlessingsWall, type PublicBlessingNote } from "./BlessingsWall";

export function RsvpAndBlessingsSection({
  weddingSlug,
  coupleTitle,
  monogramText,
  rsvpConfig,
  events,
  initialGuestName,
  initialBlessings,
}: {
  weddingSlug: string;
  coupleTitle: string;
  monogramText: string;
  rsvpConfig: RsvpConfig;
  events: WeddingEvent[];
  initialGuestName?: string | null;
  initialBlessings: PublicBlessingNote[];
}) {
  const [blessings, setBlessings] = useState<PublicBlessingNote[]>(initialBlessings);

  const handleRsvpSuccess = (newNote: PublicBlessingNote) => {
    setBlessings((prev) => [newNote, ...prev]);
  };

  return (
    <>
      <BlessingsWall coupleTitle={coupleTitle} blessings={blessings} />
      <RsvpForm
        weddingSlug={weddingSlug}
        coupleTitle={coupleTitle}
        rsvpConfig={rsvpConfig}
        events={events}
        initialGuestName={initialGuestName}
        monogramText={monogramText}
        onSuccess={handleRsvpSuccess}
      />
    </>
  );
}
