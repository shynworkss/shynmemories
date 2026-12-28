import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getPublicBlessingsForWedding,
  getPublicWeddingBySlug,
} from "@/lib/db/repository";
import { InvitationHeader } from "@/components/invitation/InvitationHeader";
import { HeroInvitation } from "@/components/invitation/HeroInvitation";
import { EnvelopeIntro } from "@/components/invitation/EnvelopeIntro";
import { MotionPreferenceProvider } from "@/components/invitation/animations/MotionPreferenceProvider";
import { StoryTimeline } from "@/components/invitation/StoryTimeline";
import { CelebrationsExperience } from "@/components/events/CelebrationsExperience";
import { VenueSection } from "@/components/maps/VenueSection";
import { GuestConciergeSection } from "@/components/invitation/GuestConciergeSection";
import { GalleryPreview } from "@/components/invitation/GalleryPreview";
import { RsvpAndBlessingsSection } from "@/components/invitation/RsvpAndBlessingsSection";
import { FaqAccordion } from "@/components/invitation/FaqAccordion";
import { ThankYouFooter } from "@/components/invitation/ThankYouFooter";
import { ScrollProgressRibbon } from "@/components/invitation/BotanicalSway";
import { MobileQuickJump } from "@/components/invitation/MobileQuickJump";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const wedding = await getPublicWeddingBySlug(slug);
  if (!wedding) {
    return {
      title: "Invitation Not Found",
      robots: { index: false, follow: false },
    };
  }

  const title = wedding.seoTitle || `${wedding.displayTitle} — Wedding Invitation`;
  const description =
    wedding.seoDescription ||
    `Celebrate the wedding of ${wedding.displayTitle}. View celebrations, schedule, venue directions, and RSVP.`;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const canonical = `${appUrl}/w/${wedding.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    robots: wedding.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      images: wedding.ogImageUrl
        ? [{ url: wedding.ogImageUrl, width: 1200, height: 630, alt: title }]
        : undefined,
    },
  };
}

function formatEnvelopeDate(iso: string, timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: timezone || "Asia/Kolkata",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export default async function PublicWeddingPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string; to?: string; guest?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const includeDraft = sp.preview === "1";
  const rawGuest =
    typeof sp.to === "string"
      ? sp.to
      : typeof sp.guest === "string"
        ? sp.guest
        : "";
  const guestName = rawGuest.replace(/[<>]/g, "").trim().slice(0, 60) || null;

  const wedding = await getPublicWeddingBySlug(slug, {
    includeDraftPreview: includeDraft,
  });

  if (!wedding) {
    notFound();
  }

  const showStory =
    wedding.themeConfig.showStorySection &&
    (Boolean(wedding.storyIntro) || wedding.storyEntries.length > 0);

  const hasSchedule = wedding.scheduleItems.length > 0;
  const hasFaqs = wedding.themeConfig.showFaqsSection && wedding.faqs.length > 0;
  const monogramText = `${wedding.coupleNameOne.trim().charAt(0).toUpperCase() || "S"} & ${wedding.coupleNameTwo.trim().charAt(0).toUpperCase() || "M"}`;
  const envelopeDateLabel = formatEnvelopeDate(wedding.weddingDate, wedding.timezone);
  const initialBlessings = await getPublicBlessingsForWedding(wedding.id);

  return (
    <MotionPreferenceProvider animationIntensity={wedding.themeConfig.animationIntensity}>
      {/* Guard pre-paint repeat-session skip without SSR hydration mismatch */}
      <script
        dangerouslySetInnerHTML={{
          __html: `try{var s=window.sessionStorage.getItem(${JSON.stringify(
            `shyn-opened-${wedding.slug}`
          )})==="1";document.documentElement.dataset.shynSkipIntro=s?"true":"false";}catch{}`,
        }}
      />
      <div className="min-h-dvh shyn-paper-surface pb-16 md:pb-0">
        <EnvelopeIntro
        weddingSlug={wedding.slug}
        coupleTitle={wedding.displayTitle}
        monogramText={monogramText}
        guestName={guestName}
        weddingDateLabel={envelopeDateLabel}
      />
      <ScrollProgressRibbon />
      <InvitationHeader
        weddingSlug={wedding.slug}
        coupleTitle={wedding.displayTitle}
        memoriesEnabled={wedding.memoriesEnabled}
        showStory={showStory}
        hasSchedule={hasSchedule}
        hasFaqs={hasFaqs}
      />

      <main id="main-invitation" tabIndex={-1}>
        <HeroInvitation wedding={wedding} guestName={guestName} />

        {showStory ? (
          <StoryTimeline
            storyIntro={wedding.storyIntro}
            storyEntries={wedding.storyEntries}
            storyVideoUrl={wedding.storyVideoUrl}
            storyVideoPosterUrl={wedding.storyVideoPosterUrl}
          />
        ) : null}

        <CelebrationsExperience
          events={wedding.events}
          scheduleItems={wedding.scheduleItems}
          weddingSlug={wedding.slug}
          memoriesEnabled={wedding.memoriesEnabled}
          timezone={wedding.timezone}
        />

        <VenueSection venues={wedding.venues} />

        <GuestConciergeSection
          stayOptions={wedding.stayOptions}
          conciergeServices={wedding.conciergeServices}
        />

        {wedding.themeConfig.showGalleryPreview ? (
          <GalleryPreview
            weddingSlug={wedding.slug}
            coupleTitle={wedding.displayTitle}
            memoriesEnabled={wedding.memoriesEnabled}
            previewItems={wedding.galleryPreviewItems}
          />
        ) : null}

        <RsvpAndBlessingsSection
          weddingSlug={wedding.slug}
          coupleTitle={wedding.displayTitle}
          monogramText={monogramText}
          rsvpConfig={wedding.rsvpConfig}
          events={wedding.events}
          initialGuestName={guestName}
          initialBlessings={initialBlessings}
        />

        {hasFaqs ? <FaqAccordion faqs={wedding.faqs} /> : null}
      </main>

      <ThankYouFooter wedding={wedding} />

      <MobileQuickJump showStory={showStory} />
    </div>
    </MotionPreferenceProvider>
  );
}
