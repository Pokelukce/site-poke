import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  Clapperboard,
  Gamepad2,
  LinkIcon,
  Radio,
  Scissors,
  Star,
  Users,
} from "lucide-react";

import { ClipGrid } from "@/components/clip-grid";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { getSiteContent } from "@/lib/site-content";
import { getTwitchLiveStatus, getTwitchRecentClips } from "@/lib/twitch";

export const dynamic = "force-dynamic";

export default async function Home() {
  const siteContent = await getSiteContent();
  const [twitchStatus, clips] = await Promise.all([
    getTwitchLiveStatus(siteContent.twitchChannelLogin),
    getTwitchRecentClips(siteContent.twitchChannelLogin, "vistos"),
  ]);
  const liveStatusText = twitchStatus.isLive ? "AO VIVO AGORA na Twitch" : siteContent.liveStatus;
  const primaryLink = twitchStatus.isLive ? twitchStatus.channelUrl : siteContent.primaryLink;
  const activeSocials = siteContent.socials.filter((social) => social.enabled);

  return (
    <main className="home-main" id="conteudo">
      <section className="hero">
        <div
          aria-hidden="true"
          className="hero-image"
          style={{ backgroundImage: `url(${JSON.stringify(siteContent.heroImageUrl)})` }}
        />
        <div className="hero-shade" aria-hidden="true" />
        <SiteNav
          current="inicio"
          logoImageUrl={siteContent.logoImageUrl}
          streamerName={siteContent.streamerName}
        />

        <div className="hero-content">
          <div className="hero-title-row">
            <div className="hero-title-copy">
              <p
                aria-live="polite"
                className={`live-pill ${twitchStatus.isLive ? "live-pill-online" : "live-pill-offline"}`}
              >
                <span aria-hidden="true" className="live-dot" />
                <Radio aria-hidden="true" size={16} />
                {liveStatusText}
              </p>
              <h1>{siteContent.streamerName}</h1>
            </div>
            {siteContent.logoImageUrl ? (
              <div
                aria-label={`Logo ${siteContent.streamerName}`}
                className="hero-logo"
                role="img"
                style={{ backgroundImage: `url(${JSON.stringify(siteContent.logoImageUrl)})` }}
              />
            ) : null}
          </div>
          <p>{siteContent.tagline}</p>
          {twitchStatus.isLive ? (
            <p className="stream-now">
              <strong>{twitchStatus.title}</strong>
              {twitchStatus.gameName ? ` · ${twitchStatus.gameName}` : ""}
              {typeof twitchStatus.viewerCount === "number"
                ? ` · ${twitchStatus.viewerCount.toLocaleString("pt-BR")} assistindo`
                : ""}
            </p>
          ) : (
            <p className="stream-now">
              Agora ele está offline. Veja os horários abaixo ou assista aos clipes enquanto a
              próxima live não começa.
            </p>
          )}
          <div className="hero-actions">
            <a className="button button-primary" href={primaryLink} rel="noreferrer" target="_blank">
              {twitchStatus.isLive ? "▶ Assistir agora" : "Ir para o canal na Twitch"}
              <ArrowUpRight aria-hidden="true" size={18} />
            </a>
            <Link className="button button-secondary" href="/clipes">
              <Scissors aria-hidden="true" size={18} />
              Ver clipes
            </Link>
            <a className="button button-ghost" href="#horarios">
              <CalendarDays aria-hidden="true" size={18} />
              Horários das lives
            </a>
          </div>
        </div>
      </section>

      <section className="section" id="horarios" aria-labelledby="horarios-titulo">
        <div className="section-title">
          <p className="eyebrow">Agenda</p>
          <h2 id="horarios-titulo">Horários das lives</h2>
          <p className="section-subtitle">
            Dias e horários em que o {siteContent.streamerName} costuma entrar ao vivo.
          </p>
        </div>
        {siteContent.schedule.length > 0 ? (
          <ul className="schedule-list">
            {siteContent.schedule.map((item, index) => (
              <li key={`${item.day}-${item.time}-${index}`}>
                <span className="schedule-day">{item.day}</span>
                <span className="schedule-time">{item.time}</span>
                <span className="schedule-title">{item.title}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-state">Agenda em breve. Acompanhe pelo canal na Twitch.</p>
        )}
      </section>

      <section className="section" aria-labelledby="jogos-titulo">
        <div className="section-title">
          <p className="eyebrow">Na live tem</p>
          <h2 id="jogos-titulo">Jogos que ele joga</h2>
        </div>
        <div className="stats-grid">
          {siteContent.games.map((game) => (
            <article key={game.name}>
              <Gamepad2 aria-hidden="true" size={26} />
              <strong>{game.name}</strong>
              <span>{game.description}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="section" aria-labelledby="clipes-titulo">
        <div className="section-title section-title-row">
          <div>
            <p className="eyebrow">Melhores momentos</p>
            <h2 id="clipes-titulo">Clipes em destaque</h2>
          </div>
          <Link className="button button-secondary" href="/clipes">
            <Clapperboard aria-hidden="true" size={18} />
            Todos os clipes
          </Link>
        </div>
        {clips.length > 0 ? (
          <ClipGrid clips={clips.slice(0, 3)} />
        ) : (
          <p className="empty-state">
            Os clipes da Twitch aparecem aqui automaticamente.{" "}
            <a href={twitchStatus.channelUrl} rel="noreferrer" target="_blank">
              Abrir o canal na Twitch
            </a>
          </p>
        )}
      </section>

      <section className="section intro-section home-about" aria-labelledby="sobre-titulo">
        <div>
          <p className="eyebrow">Sobre o canal</p>
          <h2 id="sobre-titulo">Gameplay, resenha e comunidade no mesmo lobby.</h2>
        </div>
        <div>
          <p>{siteContent.description}</p>
          {siteContent.highlights.length > 0 ? (
            <ul className="highlight-list">
              {siteContent.highlights.map((highlight) => (
                <li key={highlight}>
                  <Star aria-hidden="true" size={16} />
                  {highlight}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      <section className="section" aria-labelledby="streamers-titulo">
        <div className="section-title">
          <p className="eyebrow">Nova City</p>
          <h2 id="streamers-titulo">Streamers da cidade</h2>
          <p className="section-subtitle">
            Criadores da Nova City para acompanhar. Toque em um nome para entrar na live.
          </p>
        </div>
        <div className="streamer-grid">
          {siteContent.streamers.map((streamer) => (
            <a
              className="streamer-card"
              href={streamer.href}
              key={`${streamer.name}-${streamer.href}`}
              rel="noreferrer"
              target="_blank"
            >
              <Users aria-hidden="true" size={24} />
              <strong>{streamer.name}</strong>
              <span>
                {streamer.platform}
                {streamer.schedule ? ` · ${streamer.schedule}` : ""}
              </span>
              <span className="streamer-cta">
                Assistir <ArrowUpRight aria-hidden="true" size={16} />
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="section links-section" aria-labelledby="links-titulo">
        <div className="section-title">
          <p className="eyebrow">Onde acompanhar</p>
          <h2 id="links-titulo">Links oficiais</h2>
        </div>
        <div className="social-links">
          {activeSocials.map((social) => (
            <a
              className={social.featured ? "social-featured-link" : undefined}
              href={social.href}
              key={social.label}
              rel="noreferrer"
              target="_blank"
            >
              <LinkIcon aria-hidden="true" size={18} />
              {social.label}
              <ArrowUpRight aria-hidden="true" size={16} />
            </a>
          ))}
          <Link href="/links">Todos os links</Link>
        </div>
      </section>

      <SiteFooter socials={siteContent.socials} streamerName={siteContent.streamerName} />
    </main>
  );
}
