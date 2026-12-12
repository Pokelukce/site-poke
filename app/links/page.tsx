import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";

import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { getSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Links",
  description: "Links oficiais do POKELUK: Twitch e redes sociais.",
};

export default async function LinksPage() {
  const siteContent = await getSiteContent();
  const activeSocials = siteContent.socials.filter((social) => social.enabled);
  const featuredSocial = activeSocials.find((social) => social.featured) ?? activeSocials[0];
  const otherSocials = activeSocials.filter((social) => social !== featuredSocial);

  return (
    <main className="page-shell" id="conteudo">
      <SiteNav current="links" logoImageUrl={siteContent.logoImageUrl} streamerName={siteContent.streamerName} />
      <section className="section links-section">
        <div className="section-title">
          {siteContent.logoImageUrl ? (
            <div
              aria-label={`Logo ${siteContent.streamerName}`}
              className="page-logo"
              role="img"
              style={{ backgroundImage: `url(${JSON.stringify(siteContent.logoImageUrl)})` }}
            />
          ) : null}
          <p className="eyebrow">Onde acompanhar</p>
          <h1>Links do {siteContent.streamerName}</h1>
        </div>
        {featuredSocial ? (
          <a className="featured-social" href={featuredSocial.href} rel="noreferrer" target="_blank">
            <span>Em destaque</span>
            <strong>{featuredSocial.label}</strong>
            <ArrowUpRight aria-hidden="true" size={22} />
          </a>
        ) : null}
        <div className="social-links">
          {otherSocials.map((social) => (
            <a href={social.href} key={social.label} rel="noreferrer" target="_blank">
              {social.label}
              <ArrowUpRight aria-hidden="true" size={16} />
            </a>
          ))}
        </div>
      </section>
      <SiteFooter socials={siteContent.socials} streamerName={siteContent.streamerName} />
    </main>
  );
}
