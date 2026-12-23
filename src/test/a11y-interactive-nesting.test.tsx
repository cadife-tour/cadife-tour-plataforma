import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import { SkipToContent } from "@/shared/ui/SkipToContent/SkipToContent";
import { Header } from "@/features/marketing/Header/Header";
import { Footer } from "@/features/marketing/Footer/Footer";
import { HeroSection } from "@/features/marketing/HeroSection/HeroSection";
import { LandingSections } from "@/app/(site)/_components/LandingSections";

/**
 * Guarda de regressao de semantica interativa.
 *
 * Um elemento interativo dentro de outro (o caso classico sendo `<a>` dentro de
 * `<button>`, gerado por `Button` sem suporte a `asChild`) e HTML invalido:
 * quebra leitores de tela, navegacao por teclado e o alvo de toque.
 */
const INTERACTIVE_SELECTOR = [
  "a[href]",
  "button",
  "select",
  "textarea",
  "input:not([type='hidden'])",
  "summary",
  "[role='button']",
  "[role='link']",
].join(", ");

const describeElement = (element: Element): string => {
  const tag = element.tagName.toLowerCase();
  const attributes = ["href", "type", "role", "aria-label"]
    .map((name) => {
      const value = element.getAttribute(name);
      return value ? ` ${name}="${value}"` : "";
    })
    .join("");
  const text = (element.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);

  return `<${tag}${attributes}>${text ? ` "${text}"` : ""}`;
};

const findNestedInteractive = (root: ParentNode): string[] => {
  const violations: string[] = [];

  root.querySelectorAll(INTERACTIVE_SELECTOR).forEach((node) => {
    let parent = node.parentElement;

    while (parent) {
      if (parent.matches(INTERACTIVE_SELECTOR)) {
        violations.push(`${describeElement(node)} dentro de ${describeElement(parent)}`);
        return;
      }

      parent = parent.parentElement;
    }
  });

  return violations;
};

const expectNoNestedInteractive = (container: HTMLElement) => {
  expect(findNestedInteractive(container)).toEqual([]);
};

const renderWithLocale = (node: React.ReactNode) =>
  render(<LocaleProvider initialLocale="pt">{node}</LocaleProvider>);

describe("A11y - sem aninhamento de elementos interativos", () => {
  it("detector reconhece o padrao invalido de link dentro de botao", () => {
    const { container } = render(
      <button type="button">
        <a href="#destinos">Explorar destinos</a>
      </button>
    );

    const violations = findNestedInteractive(container);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain("dentro de <button");
  });

  it("header e footer nao aninham elementos interativos, nem com o menu movel aberto", () => {
    const { container } = renderWithLocale(
      <>
        <SkipToContent />
        <Header />
        <Footer />
      </>
    );

    expectNoNestedInteractive(container);

    const openMenu = screen.queryByRole("button", { name: "Abrir menu de navegação" });
    if (openMenu) {
      fireEvent.click(openMenu);
      expectNoNestedInteractive(container);
    }
  });

  it("hero nao aninha elementos interativos nos CTAs", () => {
    const { container } = renderWithLocale(<HeroSection />);

    expectNoNestedInteractive(container);

    const exploreLink = container.querySelector('a[href$="#destinos"]');
    expect(exploreLink).not.toBeNull();
    expect(exploreLink?.closest("button")).toBeNull();
  });

  it("secoes da landing nao aninham elementos interativos", () => {
    const { container } = renderWithLocale(<LandingSections />);

    expectNoNestedInteractive(container);

    const exploreLink = screen.getByRole("link", { name: "Explorar destinos" });
    expect(exploreLink.closest("button")).toBeNull();
  });
});
