import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as analytics from "@/core/analytics";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
import type { Locale } from "@/content/types";
import { AboutAndTrustSection } from "@/features/marketing/AboutAndTrustSection/AboutAndTrustSection";
import { reviewsLabels } from "@/features/reviews/labels";
import { demoReviews } from "@/features/reviews/mock";
import { ReviewsContent, ReviewsSkeleton } from "@/features/reviews/ReviewsContent";
import { LanguageSelector } from "@/shared/ui/LanguageSelector/LanguageSelector";
import type { ReviewsData } from "@/features/reviews/types";

const SEE_ALL = "https://maps.google.com/maps?cid=13963826498376935666";
const WRITE = "https://search.google.com/local/writereview?placeid=ChIJ88Rqe530BaYR8qjxfDd6ycE";

const renderIn = (node: React.ReactNode, locale: Locale = "pt") =>
  render(<LocaleProvider initialLocale={locale}>{node}</LocaleProvider>);

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

// O card Cadastur some após o vencimento: fixa uma data dentro da validade.
vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-08T12:00:00-03:00") });

describe("seção de avaliações", () => {
  it.each(["pt", "en", "es"] as const)("%s: fallback com os dois links oficiais", (locale) => {
    const track = vi.spyOn(analytics, "trackEvent");
    const { container } = renderIn(<AboutAndTrustSection />, locale);
    const t = reviewsLabels[locale];

    expect(screen.getByRole("heading", { level: 2, name: t.title })).toBeInTheDocument();
    expect(screen.getByText(t.unavailable)).toBeInTheDocument();
    expect(container.querySelector("blockquote")).toBeNull();
    expect(container.querySelector("#cadife-official-heading")).not.toBeNull();

    for (const [name, href, event] of [
      [t.seeAllAria, SEE_ALL, "google_reviews_clicked"],
      [t.writeAria, WRITE, "google_write_review_clicked"],
    ] as const) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(link.closest("button")).toBeNull();
      fireEvent.click(link);
      expect(track).toHaveBeenLastCalledWith(event, { locale });
    }
  });

  it("mostra resumo, estrelas, cards e aviso de demonstração", () => {
    renderIn(<ReviewsContent data={{ status: "ready", source: "demo", ...demoReviews }} />);
    expect(screen.getByText(reviewsLabels.pt.demo)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Nota 4,3 de 5" })).toBeInTheDocument();
    expect(screen.getByText("27 avaliações")).toBeInTheDocument();
    expect(screen.queryByText(/Avaliações do Google/)).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(demoReviews.reviews.length);
    expect(screen.getByText(reviewsLabels.pt.noComment)).toBeInTheDocument();
    expect(screen.getByText(reviewsLabels.pt.anonymous)).toBeInTheDocument();
    expect(screen.getByText("10 de mar. de 2026")).toBeInTheDocument();
  });

  it("identifica a fonte Google, usa singular e o formato do idioma", () => {
    const data: ReviewsData = {
      status: "ready",
      source: "google",
      averageRating: 4,
      totalCount: 1,
      reviews: demoReviews.reviews.slice(0, 1),
    };
    renderIn(<ReviewsContent data={data} />, "en");
    expect(screen.getByText("1 review · Google reviews")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Rated 4.0 out of 5" })).toBeInTheDocument();
    expect(screen.queryByText(reviewsLabels.en.demo)).toBeNull();
    expect(screen.queryByRole("button", { name: reviewsLabels.en.next })).toBeNull();
  });

  /** jsdom não tem layout: simula a geometria da lista e dispara a medição. */
  const measureList = (scrollWidth: number, clientWidth: number) => {
    const list = screen.getByRole("list");
    Object.defineProperty(list, "scrollWidth", { configurable: true, value: scrollWidth });
    Object.defineProperty(list, "clientWidth", { configurable: true, value: clientWidth });
    Object.defineProperty(list, "scrollLeft", { configurable: true, writable: true, value: 0 });
    fireEvent.scroll(list);
    return list;
  };

  it("não mostra setas quando não há o que rolar", () => {
    renderIn(<ReviewsContent data={{ status: "ready", source: "demo", ...demoReviews }} />);
    expect(screen.queryByRole("button", { name: reviewsLabels.pt.next })).toBeNull();
    measureList(900, 900);
    expect(screen.queryByRole("button", { name: reviewsLabels.pt.next })).toBeNull();
    measureList(900, 300);
    expect(screen.getByRole("button", { name: reviewsLabels.pt.next })).toBeEnabled();
    measureList(300, 300);
    expect(screen.queryByRole("button", { name: reviewsLabels.pt.next })).toBeNull();
  });

  it("torna a lista focável só quando ela rola", () => {
    renderIn(<ReviewsContent data={{ status: "ready", source: "demo", ...demoReviews }} />);
    expect(measureList(300, 300)).not.toHaveAttribute("tabindex");
    expect(measureList(900, 300)).toHaveAttribute("tabindex", "0");
  });

  it("navega com os botões do carrossel", () => {
    renderIn(<ReviewsContent data={{ status: "ready", source: "demo", ...demoReviews }} />);
    const scrollBy = vi.fn();
    const list = Object.assign(measureList(900, 300), { scrollBy });
    list.scrollLeft = 300; // no meio da lista, as duas setas ficam habilitadas
    fireEvent.scroll(list);
    fireEvent.click(screen.getByRole("button", { name: reviewsLabels.pt.next }));
    fireEvent.click(screen.getByRole("button", { name: reviewsLabels.pt.previous }));
    expect(scrollBy).toHaveBeenCalledTimes(2);
  });

  it("desabilita a seta anterior no início e a próxima no fim da lista", () => {
    renderIn(<ReviewsContent data={{ status: "ready", source: "demo", ...demoReviews }} />);
    const list = measureList(900, 300);

    const previous = screen.getByRole("button", { name: reviewsLabels.pt.previous });
    const next = screen.getByRole("button", { name: reviewsLabels.pt.next });

    expect(previous).toBeDisabled();
    expect(next).toBeEnabled();

    list.scrollLeft = 600;
    fireEvent.scroll(list);
    expect(previous).toBeEnabled();
    expect(next).toBeDisabled();
  });

  it("hidrata com o idioma do servidor mesmo quando o idioma salvo já mudou", () => {
    const data: ReviewsData = { status: "ready", source: "demo", ...demoReviews };
    const html = renderToString(<ReviewsContent data={data} />);
    expect(html).toContain(reviewsLabels.pt.demo);
    // Primeira renderização no cliente, antes dos efeitos, com provider já em ES.
    expect(
      renderToString(
        <LocaleProvider initialLocale="es">
          <ReviewsContent data={data} />
        </LocaleProvider>
      )
    ).toBe(html);
  });

  it("mostra estados vazio e de carregamento", () => {
    renderIn(
      <>
        <ReviewsContent
          data={{
            status: "ready",
            source: "demo",
            averageRating: null,
            totalCount: 0,
            reviews: [],
          }}
        />
        <ReviewsSkeleton />
      </>
    );
    expect(screen.getByText(reviewsLabels.pt.empty)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(reviewsLabels.pt.loading);
  });
});

describe("Issue #12 — comentários extensos", () => {
  const data: ReviewsData = { status: "ready", source: "demo", ...demoReviews };

  it("palavra ou URL sem espaços não alarga o card", () => {
    renderIn(<ReviewsContent data={data} />);
    // jsdom não faz layout: fixa a classe que impede o min-content de alargar o item flex.
    for (const item of screen.getAllByRole("listitem")) expect(item).toHaveClass("min-w-0");
  });

  const overflowing = (scrollHeight: number) => {
    vi.spyOn(HTMLParagraphElement.prototype, "scrollHeight", "get").mockReturnValue(scrollHeight);
    vi.spyOn(HTMLParagraphElement.prototype, "clientHeight", "get").mockReturnValue(136);
  };

  it.each(["pt", "en", "es"] as const)("%s: expande e recolhe só o card escolhido", (locale) => {
    overflowing(900);
    renderIn(<ReviewsContent data={data} />, locale);
    const t = reviewsLabels[locale];
    const comment = demoReviews.reviews[0]!.comment!;
    const name = `: ${t.reviewBy(demoReviews.reviews[0]!.author!)}`;

    const button = screen.getByRole("button", { name: t.readMore + name });
    const text = document.getElementById(button.getAttribute("aria-controls")!)!;
    expect(text).toHaveTextContent(comment);
    expect(text).toHaveClass("line-clamp-6");

    fireEvent.click(button);
    expect(button).toHaveAccessibleName(t.readLess + name);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(text).not.toHaveClass("line-clamp-6");
    expect(screen.getAllByRole("button", { expanded: true })).toHaveLength(1);

    fireEvent.click(button);
    expect(text).toHaveClass("line-clamp-6");
  });

  it("não oferece expansão quando o texto cabe nem quando não há comentário", () => {
    overflowing(136);
    renderIn(<ReviewsContent data={data} />);
    expect(screen.queryByRole("button", { name: /ler mais/i })).toBeNull();
  });
});

describe("Issue #12 — sem JavaScript", () => {
  it("o HTML do carregamento traz mensagem útil e esconde o esqueleto", () => {
    const html = renderToString(<ReviewsSkeleton />);
    expect(html).toMatch(/<noscript>.*\[data-reviews-skeleton\]\{display:none\}.*<\/noscript>/);
    expect(html).toContain(reviewsLabels.pt.unavailable);
    expect(html).toContain("data-reviews-skeleton");
  });
});

describe("Issue #12 — avatar", () => {
  it("volta à inicial quando a foto falha", () => {
    const avatarUrl = "https://lh3.googleusercontent.com/a/x";
    const { container } = renderIn(
      <ReviewsContent
        data={{
          status: "ready",
          source: "google",
          averageRating: 5,
          totalCount: 1,
          reviews: [{ ...demoReviews.reviews[0]!, avatarUrl }],
        }}
      />
    );
    const image = container.querySelector("img")!;
    expect(image).toHaveAttribute("src", avatarUrl);
    expect(image).toHaveAttribute("referrerpolicy", "no-referrer");

    fireEvent.error(image);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("listitem")).toHaveTextContent(/^PPessoa Fictícia A/);
  });
});

describe("Issue #12 — avaliações seguem o idioma global", () => {
  it("detecta o navegador, acompanha o seletor e não altera o comentário", () => {
    vi.spyOn(window.navigator, "languages", "get").mockReturnValue(["en-GB"]);
    const comment = demoReviews.reviews[0]!.comment!;
    render(
      <LocaleProvider>
        <LanguageSelector />
        <ReviewsContent data={{ status: "ready", source: "demo", ...demoReviews }} />
      </LocaleProvider>
    );

    expect(screen.getByRole("list", { name: reviewsLabels.en.listLabel })).toBeInTheDocument();
    expect(screen.getByText("27 reviews")).toBeInTheDocument();
    expect(screen.getByText("Mar 10, 2026")).toBeInTheDocument();
    expect(screen.getByText(comment)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /selected language/i }));
    fireEvent.click(screen.getByRole("option", { name: /Español/ }));

    expect(screen.getByRole("list", { name: reviewsLabels.es.listLabel })).toBeInTheDocument();
    expect(screen.getByText("27 reseñas")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Puntuación 4,3 de 5" })).toBeInTheDocument();
    expect(screen.getByText(comment)).toBeInTheDocument();
    localStorage.clear();
  });
});
