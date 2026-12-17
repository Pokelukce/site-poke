import { Redis } from "@upstash/redis";

export type SiteContent = {
  streamerName: string;
  tagline: string;
  description: string;
  heroImageUrl: string;
  logoImageUrl: string;
  liveStatus: string;
  twitchChannelLogin: string;
  primaryLink: string;
  socials: Array<{ label: string; href: string; enabled: boolean; featured: boolean }>;
  schedule: Array<{ day: string; time: string; title: string }>;
  highlights: string[];
  games: Array<{ name: string; description: string }>;
  streamers: Array<{ name: string; platform: string; href: string; schedule: string }>;
  partners: Array<{ name: string; href: string; logoUrl: string; description: string }>;
};

const contentKey = "pokeluk:site-content";

export const defaultSiteContent: SiteContent = {
  streamerName: "POKELUK",
  tagline: "GTA RP, Dead by Daylight e Fortnite — gameplay, resenha, gritaria e uma comunidade que joga junto.",
  description:
    "Acompanhe os horários das lives, os clipes mais vistos e os links oficiais em um só lugar.",
  heroImageUrl: "/images/pokeluk-hero.webp",
  logoImageUrl: "",
  liveStatus: "Ao vivo em breve",
  twitchChannelLogin: "pokeluktv",
  primaryLink: "https://www.twitch.tv/pokeluktv",
  socials: [
    { label: "Twitch", href: "https://www.twitch.tv/pokeluktv", enabled: true, featured: true },
    { label: "YouTube", href: "https://www.youtube.com/", enabled: false, featured: false },
    { label: "Instagram", href: "https://www.instagram.com/", enabled: false, featured: false },
    { label: "TikTok", href: "https://www.tiktok.com/", enabled: false, featured: false },
  ],
  schedule: [
    { day: "Segunda", time: "20:00", title: "Ranked e desafios da comunidade" },
    { day: "Quarta", time: "20:00", title: "Gameplay com squad" },
    { day: "Sexta", time: "21:00", title: "Noite dos inscritos" },
  ],
  highlights: [
    "Clipes da semana",
    "Metas da live",
    "Eventos com a comunidade",
    "Sorteios e novidades",
  ],
  games: [
    { name: "GTA RP", description: "Histórias, resenha leve e caos na cidade." },
    { name: "Dead by Daylight", description: "Sustos, gritaria e perseguição até a saída." },
    { name: "Fortnite", description: "Drop, trocação e rumo ao Victory Royale." },
  ],
  partners: [],
  streamers: [
    {
      name: "POKELUK",
      platform: "Twitch",
      href: "https://www.twitch.tv/pokeluktv",
      schedule: "Veja os horários na agenda acima",
    },
  ],
};

export const siteContent = defaultSiteContent;

function getRedis() {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return null;
  }

  return new Redis({ url, token });
}

function cleanText(value: unknown, fallback = "") {
  if (typeof value !== "string") {
    return fallback;
  }

  return value.trim().slice(0, 500);
}

function cleanUrl(value: unknown, fallback = "https://www.twitch.tv/pokeluktv") {
  const text = cleanText(value, fallback);

  try {
    const url = new URL(text);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return url.toString();
    }
  } catch {
    return fallback;
  }

  return fallback;
}

function cleanImageUrl(value: unknown, fallback = "/images/pokeluk-hero.webp") {
  const text = cleanText(value, fallback);

  if (text === "/images/pokeluk-hero.png") {
    // A versao .webp e a mesma imagem, bem mais leve (89 KB contra 1,7 MB).
    return "/images/pokeluk-hero.webp";
  }

  if (text.startsWith("/") && !text.startsWith("//")) {
    return text;
  }

  return cleanUrl(text, fallback);
}

function cleanTwitchLogin(value: unknown, fallback = "pokeluktv") {
  const text = cleanText(value, fallback).toLowerCase();
  const login = text.replace(/^https?:\/\/(www\.)?twitch\.tv\//, "").split(/[/?#]/)[0];
  const safeLogin = login.replace(/[^a-z0-9_]/g, "").slice(0, 25);

  return safeLogin || fallback;
}

function normalizeSocials(value: unknown): SiteContent["socials"] {
  if (!Array.isArray(value)) {
    return defaultSiteContent.socials;
  }

  let featuredAlreadySet = false;

  return value.slice(0, 8).map((social) => {
    const isFeatured = !featuredAlreadySet && social?.featured === true;
    featuredAlreadySet = featuredAlreadySet || isFeatured;

    return {
      label: cleanText(social?.label, "Link"),
      href: cleanUrl(social?.href, defaultSiteContent.primaryLink),
      enabled: social?.enabled !== false,
      featured: isFeatured,
    };
  });
}

export function normalizeSiteContent(value: unknown): SiteContent {
  const input = typeof value === "object" && value !== null ? (value as Partial<SiteContent>) : {};
  const savedDescription = cleanText(input.description, defaultSiteContent.description);
  // A seção de streamers da cidade foi removida do site; textos salvos antes
  // disso ainda citavam os streamers da Nova City na descrição.
  const description = savedDescription.includes("streamers da Nova City")
    ? defaultSiteContent.description
    : savedDescription;

  return {
    streamerName: cleanText(input.streamerName, defaultSiteContent.streamerName),
    tagline: cleanText(input.tagline, defaultSiteContent.tagline),
    description,
    heroImageUrl: cleanImageUrl(input.heroImageUrl, defaultSiteContent.heroImageUrl),
    logoImageUrl: cleanImageUrl(input.logoImageUrl, defaultSiteContent.logoImageUrl),
    liveStatus: cleanText(input.liveStatus, defaultSiteContent.liveStatus),
    twitchChannelLogin: cleanTwitchLogin(
      input.twitchChannelLogin,
      defaultSiteContent.twitchChannelLogin,
    ),
    primaryLink: cleanUrl(input.primaryLink, defaultSiteContent.primaryLink),
    socials: normalizeSocials(input.socials),
    schedule: Array.isArray(input.schedule)
      ? input.schedule.slice(0, 8).map((item) => ({
          day: cleanText(item?.day, "Dia"),
          time: cleanText(item?.time, "20:00"),
          title: cleanText(item?.title, "Live"),
        }))
      : defaultSiteContent.schedule,
    highlights: Array.isArray(input.highlights)
      ? input.highlights.slice(0, 8).map((item) => cleanText(item, "Destaque")).filter(Boolean)
      : defaultSiteContent.highlights,
    games: Array.isArray(input.games)
      ? input.games.slice(0, 8).map((item) => ({
          name: cleanText(item?.name, "Jogo"),
          description: cleanText(item?.description, ""),
        }))
      : defaultSiteContent.games,
    partners: Array.isArray(input.partners)
      ? input.partners.slice(0, 24).map((item) => ({
          name: cleanText(item?.name, "Empresa parceira"),
          href: cleanUrl(item?.href, defaultSiteContent.primaryLink),
          logoUrl: item?.logoUrl ? cleanImageUrl(item.logoUrl, "") : "",
          description: cleanText(item?.description, ""),
        }))
      : defaultSiteContent.partners,
    streamers: Array.isArray(input.streamers)
      ? input.streamers.slice(0, 24).map((item) => ({
          name: cleanText(item?.name, "Streamer"),
          platform: cleanText(item?.platform, "Twitch"),
          href: cleanUrl(item?.href, defaultSiteContent.primaryLink),
          schedule: cleanText(item?.schedule, ""),
        }))
      : defaultSiteContent.streamers,
  };
}

export async function getSiteContent() {
  const redis = getRedis();

  if (!redis) {
    return defaultSiteContent;
  }

  try {
    const savedContent = await redis.get<SiteContent>(contentKey);
    return savedContent ? normalizeSiteContent(savedContent) : defaultSiteContent;
  } catch (error) {
    console.error("Could not load site content from Redis.", error);
    return defaultSiteContent;
  }
}

export async function saveSiteContent(content: SiteContent) {
  const redis = getRedis();

  if (!redis) {
    throw new Error("Redis is not configured.");
  }

  const normalizedContent = normalizeSiteContent(content);
  await redis.set(contentKey, normalizedContent);

  return normalizedContent;
}
