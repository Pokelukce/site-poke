import Link from "next/link";

type SiteNavProps = {
  logoImageUrl?: string;
  streamerName?: string;
  current?: "inicio" | "clipes" | "links" | "parcerias" | "login";
};

const links = [
  { href: "/", label: "Início", key: "inicio" },
  { href: "/clipes", label: "Clipes", key: "clipes" },
  { href: "/links", label: "Links", key: "links" },
  { href: "/parcerias", label: "Parcerias", key: "parcerias" },
  { href: "/login", label: "Login", key: "login" },
] as const;

export function SiteNav({ logoImageUrl, streamerName = "POKELUK", current }: SiteNavProps) {
  return (
    <nav className="topbar" aria-label="Navegação principal">
      <Link className="brand" href="/" aria-label={`${streamerName} — página inicial`}>
        <span className="brand-mark" aria-hidden="true">
          {logoImageUrl ? (
            <span
              className="brand-logo"
              style={{ backgroundImage: `url(${JSON.stringify(logoImageUrl)})` }}
            />
          ) : (
            "PK"
          )}
        </span>
        {streamerName}
      </Link>
      <div className="topbar-links">
        {links.map((link) => (
          <Link
            aria-current={current === link.key ? "page" : undefined}
            className={current === link.key ? "nav-active" : undefined}
            href={link.href}
            key={link.key}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
