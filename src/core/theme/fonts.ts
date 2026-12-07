import { Bai_Jamjuree, Roboto } from "next/font/google";

/**
 * Tipografia oficial da CADIFE Tour:
 * - Bai Jamjuree: títulos, display, navegação e ênfase de CTA.
 * - Roboto: corpo de texto e leitura contínua.
 *
 * As variáveis CSS são consumidas por `tokens.css` (`--font-heading` e `--font-sans`).
 */
export const baiJamjuree = Bai_Jamjuree({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-bai-jamjuree",
  display: "swap",
});

export const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});
