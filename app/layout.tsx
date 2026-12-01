import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from '../components/language-provider';
import { DEFAULT_LOCALE, SITE_TITLES } from '../lib/i18n';

export const metadata: Metadata = {
  title: SITE_TITLES[DEFAULT_LOCALE],
  description: "Explore research awards from UKRI, EU CORDIS, ARIA and other UK funders, with linked evidence and annual trends where available.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={DEFAULT_LOCALE}>
      <body className="antialiased"><LanguageProvider>{children}</LanguageProvider></body>
    </html>
  );
}
