import type { Metadata, Viewport } from "next";
import { Inter, Russo_One } from "next/font/google";

import { InteractiveEffects } from "@/components/interactive-effects";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const russoOne = Russo_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-gamer",
  display: "swap",
});

const siteUrl = process.env.NEXTAUTH_URL ?? "https://pokeluk.com";
const description =
  "Site oficial do POKELUK: lives de GTA RP, Dead by Daylight e Fortnite, horários, clipes e links oficiais. Veja se ele está ao vivo agora na Twitch.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "POKELUK | Lives, horários e clipes",
    template: "%s | POKELUK",
  },
  description,
  applicationName: "POKELUK",
  authors: [{ name: "POKELUK" }],
  keywords: ["POKELUK", "live", "Twitch", "GTA RP", "Dead by Daylight", "Fortnite", "clipes"],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "POKELUK",
    title: "POKELUK | Lives, horários e clipes",
    description,
    images: [{ url: "/images/pokeluk-hero.webp", width: 1983, height: 793, alt: "POKELUK" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "POKELUK | Lives, horários e clipes",
    description,
    images: ["/images/pokeluk-hero.webp"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0a0014",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.variable} ${russoOne.variable}`}>
        <a className="skip-link" href="#conteudo">
          Pular para o conteúdo
        </a>
        {children}
        <InteractiveEffects />
      </body>
    </html>
  );
}
