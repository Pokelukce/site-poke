import Link from "next/link";

type SiteFooterProps = {
  streamerName?: string;
  socials?: Array<{ label: string; href: string; enabled: boolean }>;
};

export function SiteFooter({ streamerName = "POKELUK", socials = [] }: SiteFooterProps) {
  const activeSocials = socials.filter((social) => social.enabled);

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p>
          <strong>{streamerName}</strong> — GTA RP, Dead by Daylight e Fortnite, com resenha e
          gritaria.
        </p>
        <nav aria-label="Links do rodapé" className="footer-links">
          <Link href="/">Início</Link>
          <Link href="/clipes">Clipes</Link>
          <Link href="/links">Links</Link>
          {activeSocials.map((social) => (
            <a href={social.href} key={social.label} rel="noreferrer" target="_blank">
              {social.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
