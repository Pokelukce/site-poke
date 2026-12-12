import Image from "next/image";

import type { TwitchRecentClip } from "@/lib/twitch";

type ClipGridProps = {
  clips: TwitchRecentClip[];
};

export function ClipGrid({ clips }: ClipGridProps) {
  if (clips.length === 0) {
    return (
      <p className="empty-state">
        Nenhum clipe encontrado para este canal agora. Quando um clipe novo for criado na Twitch,
        ele aparece aqui automaticamente.
      </p>
    );
  }

  return (
    <div className="clips-grid">
      {clips.map((clip) => (
        <a
          aria-label={`Assistir ao clipe: ${clip.title}`}
          className="clip-card"
          href={clip.url}
          key={clip.id}
          rel="noreferrer"
          target="_blank"
        >
          <Image
            alt=""
            className="clip-thumb"
            height={180}
            sizes="(max-width: 820px) 100vw, 360px"
            src={clip.thumbnailUrl}
            width={320}
          />
          <div>
            <strong>{clip.title}</strong>
            <span>
              Por {clip.creatorName} · {clip.viewCount.toLocaleString("pt-BR")} views ·{" "}
              {new Date(clip.createdAt).toLocaleDateString("pt-BR")}
            </span>
          </div>
        </a>
      ))}
    </div>
  );
}
