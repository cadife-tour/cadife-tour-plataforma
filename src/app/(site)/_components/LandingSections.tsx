import type React from "react";
import { TripInMotionSection } from "@/features/marketing/TripInMotionSection/TripInMotionSection";
import { DestinationsSection } from "@/features/destinations/DestinationsSection/DestinationsSection";
import { DestinationLinks } from "@/features/destinations/DestinationLinks";
import { HowItWorksSection } from "@/features/marketing/HowItWorksSection/HowItWorksSection";
import { AboutAndTrustSection } from "@/features/marketing/AboutAndTrustSection/AboutAndTrustSection";
import { FaqAndCtaSection } from "@/features/marketing/FaqAndCtaSection/FaqAndCtaSection";

export function LandingSections({ reviews }: { reviews?: React.ReactNode }) {
  return (
    <>
      <TripInMotionSection />
      <DestinationsSection />
      <DestinationLinks />
      <HowItWorksSection />
      <AboutAndTrustSection reviews={reviews} />
      <FaqAndCtaSection />
    </>
  );
}
