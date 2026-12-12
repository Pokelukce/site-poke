import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

import { GoogleSignInButton } from "@/components/google-sign-in-button";

export const metadata: Metadata = { title: "Login", robots: { index: false, follow: false } };

type LoginPageProps = {
  searchParams?: Promise<{
    error?: string;
  }>;
};

const authErrorMessages: Record<string, string> = {
  AccessDenied: "A conta Google escolhida nao esta na lista de administradores.",
  Configuration: "As credenciais do Google ou o NEXTAUTH_SECRET nao estao configurados na Vercel.",
  OAuthSignin: "O Google recusou o inicio do login. Confira GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET.",
  OAuthCallback: "O retorno do Google falhou. Confira a URL autorizada e o NEXTAUTH_URL.",
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const error = params?.error;

  return (
    <main className="auth-page" id="conteudo">
      <Link className="back-link" href="/">
        <ArrowLeft aria-hidden="true" size={18} />
        Voltar ao site
      </Link>

      <section className="auth-box">
        <div className="auth-icon">
          <ShieldCheck aria-hidden="true" size={30} />
        </div>
        <p className="eyebrow">Area do streamer</p>
        <h1>Entrar como Pokeluk</h1>
        <p>
          Use a conta Google autorizada. O site nao salva senha e libera o painel apenas
          para o e-mail configurado.
        </p>
        <GoogleSignInButton />
        {error ? (
          <p className="auth-error" role="alert">
            {authErrorMessages[error] ?? "Nao foi possivel completar o login."}
            <br />
            <strong>Erro: {error}</strong>
          </p>
        ) : null}
      </section>
    </main>
  );
}
