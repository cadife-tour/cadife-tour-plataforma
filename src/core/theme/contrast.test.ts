import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const tokensCss = readFileSync("src/core/theme/tokens.css", "utf8");

function token(name: string): string {
  const match = tokensCss.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match?.[1]) throw new Error(`Token ${name} não encontrado em tokens.css`);
  return match[1];
}

function channel(value: number): number {
  const normalized = value / 255;
  return normalized <= 0.03928 ? normalized / 12.92 : Math.pow((normalized + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number {
  const parts = hex.replace("#", "").match(/../g);
  if (!parts || parts.length < 3) throw new Error(`Cor inválida: ${hex}`);
  const r = channel(parseInt(parts[0]!, 16));
  const g = channel(parseInt(parts[1]!, 16));
  const b = channel(parseInt(parts[2]!, 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(foreground: string, background: string): number {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe("Contraste dos tokens", () => {
  const background = token("--color-bg");
  const surface = token("--color-surface");
  const elevated = token("--color-surface-elevated");
  const muted = token("--color-surface-muted");
  const surfaces = [background, surface, elevated, muted];
  const brandPrimary = token("--color-brand-primary");
  const focus = token("--color-focus");
  const accentText = token("--color-brand-accent-text");

  it.each([
    ["texto principal", "--color-text"],
    ["texto secundário", "--color-text-muted"],
    ["texto de apoio", "--color-text-subtle"],
  ])("mantém %s em AA sobre as superfícies", (_label, name) => {
    const color = token(name);
    for (const bg of surfaces) {
      expect(contrast(color, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("mantém o texto de accent em AA sobre as superfícies", () => {
    for (const bg of surfaces) {
      expect(contrast(accentText, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("mantém o anel de foco visível como elemento não textual", () => {
    for (const bg of surfaces) {
      expect(contrast(focus, bg)).toBeGreaterThanOrEqual(3);
    }
  });

  it("mantém texto branco legível no CTA primário", () => {
    expect(contrast("#ffffff", brandPrimary)).toBeGreaterThanOrEqual(4.5);
  });
});
