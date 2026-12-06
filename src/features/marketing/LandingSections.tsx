import type React from "react";
import Link from "next/link";
import { TripInMotionSection } from "@/features/marketing/TripInMotionSection/TripInMotionSection";
import { DestinationsSection } from "@/features/destinations/DestinationsSection/DestinationsSection";
import { destinationPages } from "@/content/destinationPages";
import { HowItWorksSection } from "@/features/marketing/HowItWorksSection/HowItWorksSection";
import { AboutAndTrustSection } from "@/features/marketing/AboutAndTrustSection/AboutAndTrustSection";
import { FaqAndCtaSection } from "@/features/marketing/FaqAndCtaSection/FaqAndCtaSection";

export function LandingSections({ reviews }: { reviews?: React.ReactNode }) {
  return (
    <>
      <TripInMotionSection />
      <DestinationsSection />
      <nav aria-label="Destinos" className="flex flex-wrap justify-center gap-4 px-4 py-6">
        {destinationPages.map(({ slug, name }) => (
          <Link key={slug} href={`/destinos/${slug}`} className="underline">
            {name}
          </Link>
        ))}
      </nav>
      <HowItWorksSection />
      <AboutAndTrustSection reviews={reviews} />
      <FaqAndCtaSection />
    </>
  );
}
