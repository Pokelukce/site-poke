# Pokeluk Site

Site de apresentacao do streamer Pokeluk com painel privado usando login Google.

## Rodar localmente

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`.

## Variaveis de ambiente

Copie `.env.example` para `.env.local` e preencha:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=um-segredo-grande
GOOGLE_CLIENT_ID=client-id-do-google
GOOGLE_CLIENT_SECRET=client-secret-do-google
POKELUK_ADMIN_EMAIL=email-do-pokeluk@gmail.com
KV_REST_API_URL=url-do-upstash-redis
KV_REST_API_TOKEN=token-do-upstash-redis
BLOB_READ_WRITE_TOKEN=token-do-vercel-blob
TWITCH_CLIENT_ID=client-id-da-twitch
TWITCH_CLIENT_SECRET=client-secret-da-twitch
```

Para gerar o segredo:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## Google OAuth

No Google Cloud Console, crie credenciais OAuth para aplicativo web e adicione:

```text
http://localhost:3000/api/auth/callback/google
```

Quando publicar na Vercel, adicione tambem:

```text
https://seu-projeto.vercel.app/api/auth/callback/google
https://pokeluk.com/api/auth/callback/google
```

Na Vercel, configure `NEXTAUTH_URL` com a URL final do site.

## Seguranca

O Google confirma a identidade, mas o site so libera o painel se o e-mail for igual a
`POKELUK_ADMIN_EMAIL`. Sem essa variavel configurada, o login administrativo fica bloqueado.

As alteracoes do painel tambem passam por uma API protegida. Mesmo que alguem tente enviar dados
direto para `/api/site-content`, o servidor confere a sessao do Google antes de salvar.

## Salvar conteudo na Vercel

Para salvar alteracoes em producao, adicione Upstash Redis pelo Marketplace da Vercel e conecte ao
projeto. A Vercel injeta as variaveis `KV_REST_API_URL` e `KV_REST_API_TOKEN` automaticamente. Sem
essas variaveis, o site usa o conteudo padrao e o botao de salvar mostra erro.

## Status da Twitch

Para mostrar quando o canal esta ao vivo, crie uma aplicacao no Twitch Developer Console e configure
`TWITCH_CLIENT_ID` e `TWITCH_CLIENT_SECRET` na Vercel. O login do canal da Twitch fica editavel no
painel privado e e salvo junto com o restante do conteudo. O site consulta a API da Twitch pelo
servidor e atualiza o status com cache curto.

## Upload de imagens

Para enviar imagens pelo painel, adicione Vercel Blob ao projeto pela aba Storage/Marketplace da
Vercel. Ele cria a variavel `BLOB_READ_WRITE_TOKEN`, usada pelas rotas protegidas do painel para
enviar, listar e apagar imagens.
