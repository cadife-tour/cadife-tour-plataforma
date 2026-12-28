import type { Metadata } from "next";
import CursorRevealPoc from "./CursorRevealPoc";
import { createPageSocialMetadata } from "@/shared/layout/rootMetadata";

const title = "Cursor Reveal POC — CADIFE Tour";
const description = "Protótipo interno de interação visual com cursor.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/cursor-reveal-poc" },
  robots: { index: false, follow: false },
  ...createPageSocialMetadata({ title, description, url: "/cursor-reveal-poc" }),
};

export default function CursorRevealPocPage() {
  return <CursorRevealPoc />;
}
