import type { Metadata } from "next";
import { ArrowUpRight, Handshake } from "lucide-react";

import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { getSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Parcerias",
  description: "Empresas parceiras do POKELUK.",
};

export default async function ParceriasPage() {
  const siteContent = await getSiteContent();
  const partners = siteContent.partners ?? [];

  return (
    <main className="page-shell" id="conteudo">
      <SiteNav current="parcerias" logoImageUrl={siteContent.logoImageUrl} streamerName={siteContent.streamerName} />
      <section className="section">
        <div className="section-title">
          <p className="eyebrow">Parceiros oficiais</p>
          <h1>Parcerias do {siteContent.streamerName}</h1>
          <p className="section-subtitle">
            Empresas que apoiam o canal. Clique em uma parceira para visitar o site dela.
          </p>
        </div>
        {partners.length > 0 ? (
          <div className="partner-grid">
            {partners.map((partner, index) => (
              <a
                className="partner-card"
                href={partner.href}
                key={`${partner.name}-${index}`}
                rel="noreferrer"
                target="_blank"
              >
                {partner.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img alt={`Logo ${partner.name}`} className="partner-logo" src={partner.logoUrl} />
                ) : (
                  <span className="partner-logo partner-logo-fallback" aria-hidden="true">
                    <Handshake size={34} />
                  </span>
                )}
                <strong>{partner.name}</strong>
                {partner.description ? <span>{partner.description}</span> : null}
                <span className="partner-visit">
                  Visitar parceira
                  <ArrowUpRight aria-hidden="true" size={16} />
                </span>
              </a>
            ))}
          </div>
        ) : (
          <div className="partner-empty">
            <Handshake aria-hidden="true" size={34} />
            <p>Em breve, as empresas parceiras do canal aparecem aqui.</p>
            <a className="button button-primary" href="mailto:pokeluktv@gmail.com">
              Quero ser parceiro
            </a>
          </div>
        )}
      </section>
      <SiteFooter socials={siteContent.socials} streamerName={siteContent.streamerName} />
    </main>
  );
}
