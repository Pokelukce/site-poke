import Link from "next/link";

import type { Metadata } from "next";

import { ClipGrid } from "@/components/clip-grid";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { getSiteContent } from "@/lib/site-content";
import { getTwitchRecentClips, type TwitchClipOrder } from "@/lib/twitch";

type ClipsPageProps = {
  searchParams?: Promise<{
    ordem?: string;
  }>;
};

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Clipes",
  description: "Clipes mais recentes e mais vistos do POKELUK na Twitch.",
};

export default async function ClipsPage({ searchParams }: ClipsPageProps) {
  const params = await searchParams;
  const order: TwitchClipOrder = params?.ordem === "vistos" ? "vistos" : "recentes";
  const siteContent = await getSiteContent();
  const clips = await getTwitchRecentClips(siteContent.twitchChannelLogin, order);

  return (
    <main className="page-shell" id="conteudo">
      <SiteNav current="clipes" logoImageUrl={siteContent.logoImageUrl} streamerName={siteContent.streamerName} />
      <section className="section clips-section">
        <div className="section-title section-title-row">
          <div>
            <p className="eyebrow">Twitch</p>
            <h1>{order === "vistos" ? "Clipes mais vistos" : "Clipes mais recentes"}</h1>
          </div>
          <div className="segmented-control" aria-label="Ordenar clipes" role="group">
            <Link aria-current={order === "recentes" ? "page" : undefined} className={order === "recentes" ? "active" : ""} href="/clipes">
              Recentes
            </Link>
            <Link aria-current={order === "vistos" ? "page" : undefined} className={order === "vistos" ? "active" : ""} href="/clipes?ordem=vistos">
              Mais vistos
            </Link>
          </div>
        </div>
        <ClipGrid clips={clips} />
      </section>
      <SiteFooter socials={siteContent.socials} streamerName={siteContent.streamerName} />
    </main>
  );
}
