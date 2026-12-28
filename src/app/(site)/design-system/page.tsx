import type { Metadata } from "next";
import { DesignSystemLibrary } from "@/shared/ui/DesignSystemLibrary";
import { createPageSocialMetadata } from "@/shared/layout/rootMetadata";

const title = "Design System | CADIFE Tour";
const description =
  "Biblioteca interna de tokens visuais e componentes compartilhados da CADIFE Tour.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/design-system",
  },
  robots: {
    index: false,
    follow: false,
  },
  ...createPageSocialMetadata({ title, description, url: "/design-system" }),
};

export default function DesignSystemPage() {
  return <DesignSystemLibrary />;
}
