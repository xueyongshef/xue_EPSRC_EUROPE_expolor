import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from '../components/language-provider';
import { DEFAULT_LOCALE, SITE_TITLES } from '../lib/i18n';

export const metadata: Metadata = {
  title: SITE_TITLES[DEFAULT_LOCALE],
  description: "Explore publicly funded research from UKRI, EU CORDIS and ARIA, with project evidence and available annual trends.",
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
