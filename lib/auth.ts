import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

function normalizeEmail(email?: string | null) {
  return email?.toLowerCase().trim().replace(/^["']|["']$/g, "");
}

// Sem POKELUK_ADMIN_EMAIL(S) configurado, nenhum login e liberado (como diz o README).
// Antes havia um e-mail fixo no codigo como fallback, o que liberava o painel para
// aquela conta mesmo sem a variavel configurada. Isso foi removido por seguranca.
const adminEmails = (process.env.POKELUK_ADMIN_EMAILS ?? process.env.POKELUK_ADMIN_EMAIL ?? "")
  .split(",")
  .map(normalizeEmail)
  .filter(Boolean);

function isAdminEmail(email?: string | null) {
  const normalizedEmail = normalizeEmail(email);
  return Boolean(normalizedEmail && adminEmails.includes(normalizedEmail));
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    async signIn({ user }) {
      if (adminEmails.length === 0) {
        console.warn("POKELUK_ADMIN_EMAIL is not configured. Admin login denied.");
        return false;
      }

      const allowed = isAdminEmail(user.email);

      if (!allowed) {
        console.warn(`Admin login denied for ${user.email ?? "unknown email"}.`);
      }

      return allowed;
    },
    async jwt({ token }) {
      token.isAdmin = isAdminEmail(token.email);
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.isAdmin = Boolean(token.isAdmin);
      }

      return session;
    },
  },
  session: {
    strategy: "jwt",
  },
};
