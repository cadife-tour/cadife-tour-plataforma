import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Container } from "@/shared/ui";

const layoutCss = readFileSync("src/core/theme/layout.css", "utf8");
const globalsCss = readFileSync("src/core/theme/globals.css", "utf8");

describe("Issue #4 — estrutura responsiva global", () => {
  it.each([
    ["sm", "max-w-3xl"],
    ["md", "max-w-5xl"],
    ["lg", "max-w-7xl"],
    ["wide", "max-w-[var(--layout-wide-max)]"],
    ["full", "max-w-full"],
  ] as const)("Container %s mantém/define %s", (size, cls) => {
    render(<Container size={size} data-testid="c" />);
    expect(screen.getByTestId("c")).toHaveClass(cls);
  });

  it("usa gutter fluido único e preserva className/atributos", () => {
    render(<Container data-testid="c" className="custom" id="x" />);
    const el = screen.getByTestId("c");
    expect(el).toHaveClass("px-[var(--layout-gutter)]", "custom", "mx-auto", "w-full");
    expect(el).toHaveAttribute("id", "x");
  });

  it("className do consumidor pode sobrescrever o gutter (tailwind-merge)", () => {
    render(<Container data-testid="c" className="px-0" />);
    expect(screen.getByTestId("c")).toHaveClass("px-0");
    expect(screen.getByTestId("c")).not.toHaveClass("px-[var(--layout-gutter)]");
  });

  it("define os tokens de layout e os importa no tema", () => {
    for (const t of [
      "--layout-gutter",
      "--layout-content-max",
      "--layout-wide-max",
      "--layout-editorial-measure",
      "--layout-header-offset",
    ]) {
      expect(layoutCss).toContain(`${t}:`);
    }
    expect(globalsCss).toContain('@import "./layout.css"');
  });

  it("não redefine tokens de navegação do Header", () => {
    expect(layoutCss.replace(/\/\*[\s\S]*?\*\//g, "")).not.toContain("--header-desktop-width");
  });
});
