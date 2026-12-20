import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { baiJamjuree, roboto } from "@/core/theme/fonts";

const read = (p: string) => readFileSync(p, "utf8");

/** Dois root layouts: PT na raiz e idiomas prefixados. */
const rootLayouts = ["src/app/(site)/layout.tsx", "src/app/(intl)/[locale]/layout.tsx"];

describe("Tipografia oficial", () => {
  it("carrega Roboto para corpo e Bai Jamjuree para títulos", () => {
    expect(roboto.variable).toBe("font-roboto");
    expect(baiJamjuree.variable).toBe("font-bai-jamjuree");

    for (const file of rootLayouts) {
      const layout = read(file);
      expect(layout).toContain("roboto.variable");
      expect(layout).toContain("baiJamjuree.variable");
    }

    const tokens = read("src/core/theme/tokens.css");
    expect(tokens).toMatch(/--font-sans:\s*var\(--font-roboto(?:, Roboto)?\),[^;]*sans-serif;/);
    expect(tokens).toMatch(
      /--font-heading:\s*var\(--font-bai-jamjuree,\s*"Bai Jamjuree"\),\s*var\(--font-sans\),\s*sans-serif;/
    );
  });

  it("aplica a fonte de títulos globalmente", () => {
    const globals = read("src/core/theme/globals.css");
    expect(globals).toMatch(
      /h1,\s*h2,\s*h3,\s*h4,\s*h5,\s*h6\s*\{[\s\S]*?font-family:\s*var\(--font-heading\)/
    );
  });

  it("não usa Fraunces nem Manrope", () => {
    for (const file of ["src/core/theme/fonts.ts", "src/core/theme/tokens.css", ...rootLayouts]) {
      expect(read(file)).not.toMatch(/fraunces|manrope/i);
    }
  });
});
