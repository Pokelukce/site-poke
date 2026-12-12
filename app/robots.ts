import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXTAUTH_URL ?? "https://pokeluk.com";
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/login", "/api/"] }],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
