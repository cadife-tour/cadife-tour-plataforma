import type { Metadata } from "next";
import { LandingSections } from "@/app/(site)/_components/LandingSections";
import { GoogleReviewsSlot } from "@/features/reviews/GoogleReviewsSlot";
import { HomePageSwitcher } from "@/features/marketing/HomePageSwitcher";
import { ContinuousJourneyHero } from "@/features/travel-experience/components/ContinuousJourneyHero";

export const metadata: Metadata = {
  title: "CADIFE Tour — Jornada contínua",
  description:
    "Versão alternativa da página inicial da CADIFE Tour com jornada contínua de destinos.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/" },
};

export default function AlternativeHomePage() {
  return (
    <div className="flex flex-col">
      <HomePageSwitcher current={2} />
      <ContinuousJourneyHero />
      <LandingSections reviews={<GoogleReviewsSlot />} />
    </div>
  );
}
