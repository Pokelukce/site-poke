"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Gamepad2,
  Handshake,
  ImageIcon,
  LinkIcon,
  Plus,
  Radio,
  Save,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from "lucide-react";

import type { SiteContent } from "@/lib/site-content";

type SaveState = "idle" | "saving" | "saved" | "error";

type AdminDashboardProps = {
  initialContent: SiteContent;
};

type UploadedImage = {
  url: string;
  pathname: string;
  size?: number;
  uploadedAt?: string;
};

export function AdminDashboard({ initialContent }: AdminDashboardProps) {
  const [draft, setDraft] = useState<SiteContent>(initialContent);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [message, setMessage] = useState("");
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [imageState, setImageState] = useState<SaveState>("idle");
  const [imageMessage, setImageMessage] = useState("");

  useEffect(() => {
    async function loadImages() {
      const response = await fetch("/api/images");

      if (!response.ok) {
        return;
      }

      const data = (await response.json()) as { images: UploadedImage[] };
      setImages(data.images);
    }

    void loadImages();
  }, []);

  function updateSocial(index: number, social: SiteContent["socials"][number]) {
    const socials = [...draft.socials];
    socials[index] = social;
    setDraft({ ...draft, socials });
  }

  function addSocial() {
    setDraft({
      ...draft,
      socials: [
        ...draft.socials,
        {
          label: "Nova rede",
          href: "https://",
          enabled: true,
          featured: draft.socials.length === 0,
        },
      ],
    });
  }

  function removeSocial(index: number) {
    setDraft({
      ...draft,
      socials: draft.socials.filter((_, socialIndex) => socialIndex !== index),
    });
  }

  function featureSocial(index: number) {
    setDraft({
      ...draft,
      socials: draft.socials.map((social, socialIndex) => ({
        ...social,
        featured: socialIndex === index,
        enabled: socialIndex === index ? true : social.enabled,
      })),
    });
  }

  function updatePartner(index: number, partner: SiteContent["partners"][number]) {
    const partners = [...(draft.partners ?? [])];
    partners[index] = partner;
    setDraft({ ...draft, partners });
  }

  async function uploadPartnerLogo(index: number, file?: File) {
    if (!file) {
      return;
    }
    setImageState("saving");
    setImageMessage("");
    const formData = new FormData();
    formData.append("image", file);
    const response = await fetch("/api/images", { method: "POST", body: formData });
    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      setImageState("error");
      setImageMessage(data?.error ?? "Nao foi possivel enviar a logo.");
      return;
    }
    const data = (await response.json()) as { image: UploadedImage };
    setImages((currentImages) => [data.image, ...currentImages]);
    setDraft((current) => {
      const partners = [...(current.partners ?? [])];
      if (partners[index]) {
        partners[index] = { ...partners[index], logoUrl: data.image.url };
      }
      return { ...current, partners };
    });
    setImageState("saved");
    setImageMessage("Logo enviada. Clique em Salvar alteracoes para publicar.");
  }

  async function uploadImage(file?: File) {
    if (!file) {
      return;
    }

    setImageState("saving");
    setImageMessage("");

    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch("/api/images", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      setImageState("error");
      setImageMessage(data?.error ?? "Nao foi possivel enviar a imagem.");
      return;
    }

    const data = (await response.json()) as { image: UploadedImage };
    setImages((currentImages) => [data.image, ...currentImages]);
    setDraft((current) => ({ ...current, heroImageUrl: data.image.url }));
    setImageState("saved");
    setImageMessage("Imagem enviada e selecionada.");
  }

  async function deleteImage(imageUrl: string) {
    setImageState("saving");
    setImageMessage("");

    const response = await fetch("/api/images", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url: imageUrl }),
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      setImageState("error");
      setImageMessage(data?.error ?? "Nao foi possivel apagar a imagem.");
      return;
    }

    setImages((currentImages) => currentImages.filter((image) => image.url !== imageUrl));
    setDraft((current) =>
      current.heroImageUrl === imageUrl
        ? { ...current, heroImageUrl: "/images/pokeluk-hero.webp" }
        : current,
    );
    setImageState("saved");
    setImageMessage("Imagem apagada.");
  }

  function selectImage(imageUrl: string) {
    setDraft({ ...draft, heroImageUrl: imageUrl });
    setImageState("saved");
    setImageMessage("Imagem selecionada. Clique em Salvar alteracoes para publicar no site.");
  }

  async function saveContent() {
    setSaveState("saving");
    setMessage("");

    const response = await fetch("/api/site-content", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(draft),
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      setSaveState("error");
      setMessage(data?.error ?? "Nao foi possivel salvar agora.");
      return;
    }

    const savedContent = (await response.json()) as SiteContent;
    setDraft(savedContent);
    setSaveState("saved");
    setMessage("Alteracoes salvas. O site publico ja esta usando estes dados.");
  }

  return (
    <div className="admin-grid">
      <section className="admin-panel admin-panel-wide">
        <div className="panel-heading">
          <Sparkles aria-hidden="true" size={20} />
          <div>
            <p className="eyebrow">Pagina inicial</p>
            <h2>Apresentacao do streamer</h2>
          </div>
        </div>

        <label className="field">
          <span>Nome</span>
          <input
            value={draft.streamerName}
            onChange={(event) => setDraft({ ...draft, streamerName: event.target.value })}
          />
        </label>

        <label className="field">
          <span>Frase de destaque</span>
          <input
            value={draft.tagline}
            onChange={(event) => setDraft({ ...draft, tagline: event.target.value })}
          />
        </label>

        <label className="field">
          <span>Descricao</span>
          <textarea
            rows={4}
            value={draft.description}
            onChange={(event) => setDraft({ ...draft, description: event.target.value })}
          />
        </label>

      </section>

      <section className="admin-panel admin-panel-wide">
        <div className="panel-heading">
          <ImageIcon aria-hidden="true" size={20} />
          <div>
            <p className="eyebrow">Visual</p>
            <h2>Imagem de fundo</h2>
          </div>
        </div>

        <div className="image-manager">
          <label className="upload-box">
            <Upload aria-hidden="true" size={20} />
            <span>{imageState === "saving" ? "Enviando..." : "Enviar imagem"}</span>
            <input
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              disabled={imageState === "saving"}
              onChange={(event) => void uploadImage(event.target.files?.[0])}
              type="file"
            />
          </label>

          <label className="field">
            <span>Imagem de fundo selecionada</span>
            <input
              value={draft.heroImageUrl}
              onChange={(event) => setDraft({ ...draft, heroImageUrl: event.target.value })}
            />
          </label>

          <label className="field">
            <span>Logo selecionada</span>
            <input
              placeholder="Envie ou selecione uma imagem"
              value={draft.logoImageUrl}
              onChange={(event) => setDraft({ ...draft, logoImageUrl: event.target.value })}
            />
          </label>
        </div>

        {imageMessage ? (
          <p aria-live="polite" className={`admin-status admin-status-${imageState}`}>{imageMessage}</p>
        ) : null}

        <div className="image-grid">
          {images.map((image) => (
            <article
              className={`image-tile ${draft.heroImageUrl === image.url ? "image-tile-active" : ""}`}
              key={image.url}
            >
              <div
                aria-label="Previa da imagem"
                className="image-preview"
                role="img"
                style={{ backgroundImage: `url(${JSON.stringify(image.url)})` }}
              />
              <div>
                <button
                  className="button button-muted"
                  onClick={() => selectImage(image.url)}
                  type="button"
                >
                  {draft.heroImageUrl === image.url ? "Fundo atual" : "Usar fundo"}
                </button>
                <button
                  className="button button-muted"
                  onClick={() => {
                    setDraft({ ...draft, logoImageUrl: image.url });
                    setImageState("saved");
                    setImageMessage("Logo selecionada. Clique em Salvar alteracoes para publicar.");
                  }}
                  type="button"
                >
                  {draft.logoImageUrl === image.url ? "Logo atual" : "Usar logo"}
                </button>
                <button
                  aria-label="Apagar imagem"
                  className="icon-button danger-button"
                  onClick={() => void deleteImage(image.url)}
                  type="button"
                >
                  <Trash2 aria-hidden="true" size={17} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="admin-panel">
        <div className="panel-heading">
          <Radio aria-hidden="true" size={20} />
          <div>
            <p className="eyebrow">Twitch</p>
            <h2>Canal e botao principal</h2>
          </div>
        </div>

        <label className="field">
          <span>Canal da Twitch</span>
          <input
            placeholder="pokeluktv"
            value={draft.twitchChannelLogin}
            onChange={(event) => setDraft({ ...draft, twitchChannelLogin: event.target.value })}
          />
        </label>

        <label className="field">
          <span>Link do botao principal</span>
          <input
            inputMode="url"
            type="url"
            value={draft.primaryLink}
            onChange={(event) => setDraft({ ...draft, primaryLink: event.target.value })}
          />
        </label>

        <label className="field">
          <span>Texto quando estiver offline</span>
          <input
            placeholder="Ao vivo em breve"
            value={draft.liveStatus}
            onChange={(event) => setDraft({ ...draft, liveStatus: event.target.value })}
          />
        </label>
      </section>

      <section className="admin-panel">
        <div className="panel-heading">
          <LinkIcon aria-hidden="true" size={20} />
          <div>
            <p className="eyebrow">Redes</p>
            <h2>Links publicos</h2>
          </div>
        </div>

        {draft.socials.map((social, index) => (
          <div className={`social-row ${social.featured ? "social-row-featured" : ""}`} key={`social-${index}`}>
            <label className="toggle-field">
              <input
                checked={social.enabled}
                onChange={(event) => updateSocial(index, { ...social, enabled: event.target.checked })}
                type="checkbox"
              />
              <span className="toggle-switch" aria-hidden="true" />
              <span>{social.enabled ? "Ativa" : "Off"}</span>
            </label>
            <input
              aria-label="Rede social"
              value={social.label}
              onChange={(event) => updateSocial(index, { ...social, label: event.target.value })}
            />
            <input
              aria-label="URL"
              value={social.href}
              onChange={(event) => updateSocial(index, { ...social, href: event.target.value })}
            />
            <button
              aria-label={`Destacar ${social.label}`}
              className={`icon-button ${social.featured ? "featured-button-active" : ""}`}
              onClick={() => featureSocial(index)}
              type="button"
            >
              <Star aria-hidden="true" size={17} />
            </button>
            <button
              aria-label={`Apagar ${social.label}`}
              className="icon-button danger-button"
              onClick={() => removeSocial(index)}
              type="button"
            >
              <Trash2 aria-hidden="true" size={17} />
            </button>
          </div>
        ))}

        <button className="button button-muted" onClick={addSocial} type="button">
          <Plus aria-hidden="true" size={18} />
          Adicionar rede
        </button>
      </section>

      <section className="admin-panel admin-panel-wide">
        <div className="panel-heading">
          <CalendarDays aria-hidden="true" size={20} />
          <div>
            <p className="eyebrow">Agenda</p>
            <h2>Horarios das lives</h2>
          </div>
        </div>
        {draft.schedule.map((item, index) => (
          <div className="admin-row admin-row-schedule" key={`schedule-${index}`}>
            <input
              aria-label="Dia da semana"
              placeholder="Segunda"
              value={item.day}
              onChange={(event) => {
                const schedule = [...draft.schedule];
                schedule[index] = { ...item, day: event.target.value };
                setDraft({ ...draft, schedule });
              }}
            />
            <input
              aria-label="Horario"
              placeholder="20:00"
              value={item.time}
              onChange={(event) => {
                const schedule = [...draft.schedule];
                schedule[index] = { ...item, time: event.target.value };
                setDraft({ ...draft, schedule });
              }}
            />
            <input
              aria-label="Titulo da live"
              placeholder="GTA RP na Nova City"
              value={item.title}
              onChange={(event) => {
                const schedule = [...draft.schedule];
                schedule[index] = { ...item, title: event.target.value };
                setDraft({ ...draft, schedule });
              }}
            />
            <button
              aria-label={`Apagar horario de ${item.day}`}
              className="icon-button danger-button"
              onClick={() =>
                setDraft({ ...draft, schedule: draft.schedule.filter((_, i) => i !== index) })
              }
              type="button"
            >
              <Trash2 aria-hidden="true" size={17} />
            </button>
          </div>
        ))}
        <button
          className="button button-muted"
          onClick={() =>
            setDraft({
              ...draft,
              schedule: [...draft.schedule, { day: "Dia", time: "20:00", title: "Live" }],
            })
          }
          type="button"
        >
          <Plus aria-hidden="true" size={18} />
          Adicionar horario
        </button>
      </section>

      <section className="admin-panel">
        <div className="panel-heading">
          <Gamepad2 aria-hidden="true" size={20} />
          <div>
            <p className="eyebrow">Jogos</p>
            <h2>Jogos da live</h2>
          </div>
        </div>
        {draft.games.map((game, index) => (
          <div className="admin-row admin-row-game" key={`game-${index}`}>
            <input
              aria-label="Nome do jogo"
              placeholder="GTA RP"
              value={game.name}
              onChange={(event) => {
                const games = [...draft.games];
                games[index] = { ...game, name: event.target.value };
                setDraft({ ...draft, games });
              }}
            />
            <input
              aria-label="Descricao do jogo"
              placeholder="Descricao curta"
              value={game.description}
              onChange={(event) => {
                const games = [...draft.games];
                games[index] = { ...game, description: event.target.value };
                setDraft({ ...draft, games });
              }}
            />
            <button
              aria-label={`Apagar ${game.name}`}
              className="icon-button danger-button"
              onClick={() => setDraft({ ...draft, games: draft.games.filter((_, i) => i !== index) })}
              type="button"
            >
              <Trash2 aria-hidden="true" size={17} />
            </button>
          </div>
        ))}
        <button
          className="button button-muted"
          onClick={() =>
            setDraft({ ...draft, games: [...draft.games, { name: "Novo jogo", description: "" }] })
          }
          type="button"
        >
          <Plus aria-hidden="true" size={18} />
          Adicionar jogo
        </button>

        <label className="field field-spaced">
          <span>Destaques do canal (um por linha)</span>
          <textarea
            rows={4}
            value={draft.highlights.join("\n")}
            onChange={(event) =>
              setDraft({ ...draft, highlights: event.target.value.split("\n") })
            }
          />
        </label>
      </section>


      <section className="admin-panel admin-panel-wide">
        <div className="panel-heading">
          <Handshake aria-hidden="true" size={20} />
          <div>
            <p className="eyebrow">Parcerias</p>
            <h2>Empresas parceiras</h2>
          </div>
        </div>
        {(draft.partners ?? []).map((partner, index) => (
          <div className="partner-admin-row" key={`partner-${index}`}>
            {partner.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt={`Logo ${partner.name}`} className="partner-admin-logo" src={partner.logoUrl} />
            ) : (
              <span className="partner-admin-logo partner-logo-fallback" aria-hidden="true">
                <Handshake size={24} />
              </span>
            )}
            <input
              aria-label="Nome da empresa"
              placeholder="Nome da empresa"
              value={partner.name}
              onChange={(event) => updatePartner(index, { ...partner, name: event.target.value })}
            />
            <input
              aria-label="Link da empresa"
              placeholder="https://site-da-empresa.com"
              value={partner.href}
              onChange={(event) => updatePartner(index, { ...partner, href: event.target.value })}
            />
            <input
              aria-label="Descricao curta"
              placeholder="Descricao curta (opcional)"
              value={partner.description}
              onChange={(event) => updatePartner(index, { ...partner, description: event.target.value })}
            />
            <label className="button button-muted partner-upload">
              <Upload aria-hidden="true" size={16} />
              Logo
              <input
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={(event) => void uploadPartnerLogo(index, event.target.files?.[0])}
                type="file"
              />
            </label>
            <button
              aria-label={`Apagar ${partner.name}`}
              className="icon-button danger-button"
              onClick={() =>
                setDraft({ ...draft, partners: (draft.partners ?? []).filter((_, i) => i !== index) })
              }
              type="button"
            >
              <Trash2 aria-hidden="true" size={17} />
            </button>
          </div>
        ))}
        <button
          className="button button-muted"
          onClick={() =>
            setDraft({
              ...draft,
              partners: [
                ...(draft.partners ?? []),
                { name: "Nova empresa", href: "https://", logoUrl: "", description: "" },
              ],
            })
          }
          type="button"
        >
          <Plus aria-hidden="true" size={18} />
          Adicionar empresa parceira
        </button>
      </section>

      <section className="admin-actions">
        <button
          className="button button-primary"
          disabled={saveState === "saving"}
          onClick={saveContent}
          type="button"
        >
          <Save aria-hidden="true" size={18} />
          {saveState === "saving" ? "Salvando..." : "Salvar alteracoes"}
        </button>
        {message ? (
          <p aria-live="polite" className={`admin-status admin-status-${saveState}`}>
            {message}
          </p>
        ) : null}
      </section>
    </div>
  );
}
