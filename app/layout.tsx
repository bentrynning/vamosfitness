import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import "./globals.css";
import { LocaleProvider } from "./components/locale-provider";
import SiteChrome from "./components/site-chrome";

const bodyFont = Barlow({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const displayFont = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  style: ["normal", "italic"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { metadata } = getMessages(await getLocale());
  return {
    title: { default: metadata.title, template: "%s | Vamos Football Fitness" },
    description: metadata.description,
    icons: { icon: "/logo-symbol.svg" },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  return (
    <html lang={locale} data-scroll-behavior="smooth">
      <body className={`${bodyFont.variable} ${displayFont.variable}`}>
        <LocaleProvider locale={locale}>
          <SiteChrome>{children}</SiteChrome>
        </LocaleProvider>
      </body>
    </html>
  );
}
