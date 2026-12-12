# POKELUK — site melhorado

Versão melhorada do `pokeluk-site-main.zip`, pronta para usar. Nada do que já
funcionava foi removido: login Google (next-auth), painel `/admin`, API de
conteúdo, upload de imagens (Vercel Blob), conteúdo salvo no Upstash Redis e
status ao vivo da Twitch continuam com **as mesmas variáveis de ambiente**.

## Visual (roxo, branco e preto)

- Paleta refeita só em **roxo, branco e preto** (o azul era de outro site).
- Hierarquia clara: selo **AO VIVO AGORA** bem visível quando está ao vivo
  (roxo com ponto pulsante) e selo discreto de offline, com texto explicando o
  que fazer em cada caso.
- Botões grandes (mínimo de 54px), navegação fixa no topo com a página atual
  destacada em roxo, cards com bordas arredondadas e bom contraste.
- Responsivo no celular: botões ocupam a largura toda, agenda e cards empilham.

## Página inicial mais completa

Antes a home só tinha hero, "sobre" e dois cards de categoria. Agora tem, nesta
ordem:

1. Hero com status ao vivo/offline, título/jogo/espectadores quando ao vivo e
   botões "Assistir agora", "Ver clipes" e "Horários das lives".
2. **Horários das lives** (agenda editável no admin).
3. **Jogos que ele joga**: GTA RP, Dead by Daylight e Fortnite (editável).
4. **Clipes em destaque**: os 3 clipes mais vistos da Twitch, automáticos.
5. Sobre o canal + destaques (editável).
6. **Streamers da Nova City** (novo, editável no admin).
7. Links oficiais + rodapé com navegação.

## Painel admin

- Novos painéis editáveis: **agenda/horários**, **jogos**, **destaques**,
  **streamers da Nova City** e o **texto exibido quando estiver offline**.
  (Agenda e destaques já existiam no modelo de dados, mas não apareciam no site
  nem dava para editar.)
- Conteúdo antigo salvo no Redis continua válido: campos novos (`games`,
  `streamers`) ganham valores padrão automaticamente na leitura.

## Correções de bugs e segurança

1. **Canal errado**: o padrão era `pokeluk` (login, link principal e rede
   Twitch). O canal real é **`pokeluktv`** — corrigido em todo o código.
   Se já existe conteúdo salvo no Redis com o canal antigo, corrija uma vez no
   painel admin (campo "Canal da Twitch").
2. **E-mail de admin fixo no código**: `lib/auth.ts` tinha um e-mail hardcoded
   como fallback, liberando o painel para aquela conta mesmo sem
   `POKELUK_ADMIN_EMAIL` configurado — o contrário do que o README promete.
   Removido: sem a variável, nenhum login é liberado.
   **Atenção:** configure `POKELUK_ADMIN_EMAIL` na Vercel com o seu e-mail
   Google, senão você não entra no painel.
3. **Links genéricos**: YouTube/Instagram/TikTok apontavam para as páginas
   iniciais das plataformas e estavam ativos. Agora começam **desativados**;
   ative no admin quando colocar as URLs reais. Nenhuma URL nova foi inventada.
4. **`.env.example` faltando**: o README mandava copiar esse arquivo, mas ele
   não existia no zip (e estava no `.gitignore`). Criado com placeholders e
   removido do `.gitignore`.
5. **Upload de imagem**: SVG não é mais aceito (pode carregar script e o blob é
   público). Aceitos: PNG, JPG, WebP, GIF e AVIF, até 5 MB.
6. **Apagar imagem**: a API agora só apaga arquivos do prefixo do próprio
   painel (`pokeluk/backgrounds/`), nunca uma URL qualquer.
7. **Estado desatualizado no admin**: upload/exclusão de imagem usava o
   `draft` antigo dentro de função assíncrona (podia desfazer edição feita
   enquanto enviava). Corrigido com atualização funcional de estado.
8. **Imagem hero pesada**: `pokeluk-hero.png` tinha 1,7 MB como fundo CSS.
   Gerada a mesma imagem em WebP com **89 KB** e o padrão passou a apontar para
   ela; conteúdo salvo apontando para o `.png` é convertido automaticamente.

## SEO, acessibilidade e performance

- Metadata completa: título com template, descrição, Open Graph, Twitter Card,
  `robots.txt`, `sitemap.xml`, favicon (`app/icon.svg`) e `theme-color`.
  `/admin` e `/login` com `noindex`.
- Acessibilidade: link "Pular para o conteúdo", foco visível em tudo que é
  clicável, `aria-current` na navegação, `aria-live` no status e nas mensagens
  do admin, `role="alert"` no erro de login, alvos de toque de 46–56px e
  respeito a `prefers-reduced-motion`.
- Performance: uma fonte a menos (saiu a Sora, ficaram Inter + Russo One),
  hero WebP 19x mais leve, `sizes` nas miniaturas de clipes e domínio do
  Vercel Blob liberado no `next/image`.
- Headers de segurança básicos no `next.config.mjs`
  (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`,
  `Permissions-Policy`).

## Como rodar

```bash
npm install
cp .env.example .env.local   # preencha as variáveis
npm run dev                  # http://localhost:3000
```

Comandos de conferência: `npm run lint`, `npm run typecheck`, `npm run build`.

## Como publicar (Vercel)

1. Suba esta pasta para um repositório e importe na Vercel (ou `vercel deploy`).
2. Configure as variáveis de ambiente (as mesmas de antes):
   `NEXTAUTH_URL` (URL final do site), `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`,
   `GOOGLE_CLIENT_SECRET`, `POKELUK_ADMIN_EMAIL` (seu e-mail Google — **obrigatório**
   agora), `KV_REST_API_URL` e `KV_REST_API_TOKEN` (Upstash Redis),
   `BLOB_READ_WRITE_TOKEN` (Vercel Blob), `TWITCH_CLIENT_ID` e
   `TWITCH_CLIENT_SECRET`.
3. No Google Cloud Console, autorize o retorno
   `https://SEU-DOMINIO/api/auth/callback/google`.
4. Entre em `/login` com a conta Google do `POKELUK_ADMIN_EMAIL`, confira o
   canal da Twitch (`pokeluktv`), ajuste horários, jogos, links reais e
   cadastre os streamers da Nova City.

Sem Redis, o site mostra o conteúdo padrão e o botão de salvar avisa o erro.
Sem as chaves da Twitch, o site mostra o texto de offline e nenhum clipe —
nada quebra.

## Testes feitos nesta versão

- `npm install`, `npm run lint` (sem avisos), `npm run typecheck` e
  `npm run build` — todos passando, inclusive **sem nenhuma variável de
  ambiente configurada**.
- Servidor de produção local testado: `/`, `/clipes`, `/links`, `/login`,
  `/robots.txt`, `/sitemap.xml` e `/icon.svg` respondendo 200, e
  `/api/site-content` retornando o conteúdo com `pokeluktv`.

## Próximos passos sugeridos (não implementados)

- Status ao vivo também da **Kick** (hoje só Twitch, como já era).
- Player embutido da live na home quando estiver ao vivo.
- Foto/avatar de cada streamer da Nova City no card.
