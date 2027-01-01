import "@/core/theme/globals.css";
import { baiJamjuree, roboto } from "@/core/theme/fonts";
import { LocaleProvider } from "@/core/i18n/LocaleContext";
export const metadata = {
  title: "Smart Travel | CADIFE Tour — POC",
  robots: { index: false, follow: false },
};
export default function PrototypeLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={baiJamjuree.variable + " " + roboto.variable}>
      <body>
        <LocaleProvider initialLocale="pt" persistPreference={false}>
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
