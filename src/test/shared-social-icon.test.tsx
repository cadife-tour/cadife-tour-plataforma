import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { SocialIcon } from "@/shared/ui/SocialIcon";

const IDS = ["instagram", "facebook", "tiktok", "youtube"] as const;

describe("SocialIcon compartilhado", () => {
  it.each(IDS)("renderiza %s como SVG decorativo com classe padrão", (id) => {
    const { container } = render(<SocialIcon id={id} />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
    expect(svg).toHaveAttribute("stroke", "currentColor");
    expect(svg).toHaveClass("h-3.5", "w-3.5", "shrink-0");
  });

  it("aceita className personalizada", () => {
    const { container } = render(<SocialIcon id="instagram" className="h-4 w-4" />);
    expect(container.querySelector("svg")).toHaveClass("h-4", "w-4");
  });

  it("features não dependem uma da outra para os ícones", () => {
    const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
    const contact = read("src/features/marketing/ContactSection/ContactSection.tsx");
    expect(contact).not.toContain("features/marketing/Footer");
    expect(contact).toContain('from "@/shared/ui/SocialIcon"');
  });
});
