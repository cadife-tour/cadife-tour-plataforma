import type { Metadata } from "next";
import CursorRevealPoc from "./CursorRevealPoc";

export const metadata: Metadata = {
  title: "Cursor Reveal POC — CADIFE Tour",
  description: "Protótipo interno de interação visual com cursor.",
  alternates: { canonical: "/cursor-reveal-poc" },
  robots: { index: false, follow: false },
};

export default function CursorRevealPocPage() {
  return <CursorRevealPoc />;
}
