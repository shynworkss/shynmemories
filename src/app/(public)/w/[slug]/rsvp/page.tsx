import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { getPublicWeddingBySlug } from "@/lib/db/repository";
import { InvitationHeader } from "@/components/invitation/InvitationHeader";
import { RsvpForm } from "@/components/forms/RsvpForm";
import { ThankYouFooter } from "@/components/invitation/ThankYouFooter";
import { GardenAtmosphere } from "@/components/invitation/GardenAtmosphere";
import { MotionPreferenceProvider } from "@/components/invitation/animations/MotionPreferenceProvider";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const wedding = await getPublicWeddingBySlug(slug);
  if (!wedding) return { title: "RSVP Not Found", robots: { index: false } };
  return {
    title: `RSVP — ${wedding.displayTitle}`,
    robots: wedding.noIndex ? { index: false, follow: false } : undefined,
  };
}

export default async function DedicatedRsvpPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const wedding = await getPublicWeddingBySlug(slug);
  if (!wedding) notFound();

  return (
    <MotionPreferenceProvider animationIntensity={wedding.themeConfig.animationIntensity}>
      <div className="relative isolate min-h-dvh shyn-paper-surface">
        <GardenAtmosphere />
        <InvitationHeader
          weddingSlug={wedding.slug}
          coupleTitle={wedding.displayTitle}
          showStory={false}
          hasSchedule={false}
        />
        <main id="main-invitation" className="relative z-10 pt-6">
          <div className="mx-auto max-w-2xl px-4 sm:px-6">
            <Link
              href={`/w/${wedding.slug}`}
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#682536] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to {wedding.displayTitle}&apos;s Invitation
            </Link>
          </div>
          <RsvpForm
            weddingSlug={wedding.slug}
            coupleTitle={wedding.displayTitle}
            rsvpConfig={wedding.rsvpConfig}
            events={wedding.events}
          />
        </main>
        <ThankYouFooter wedding={wedding} />
      </div>
    </MotionPreferenceProvider>
  );
}
