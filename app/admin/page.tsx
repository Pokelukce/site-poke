import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { AdminDashboard } from "@/components/admin-dashboard";
import { SignOutButton } from "@/components/sign-out-button";
import { authOptions } from "@/lib/auth";
import { getSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Painel", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.isAdmin) {
    redirect("/login");
  }

  const siteContent = await getSiteContent();

  return (
    <main className="admin-page" id="conteudo">
      <header className="admin-header">
        <div>
          <p className="eyebrow">Painel privado</p>
          <h1>Gerenciar site do Pokeluk</h1>
          <span>{session.user.email}</span>
        </div>
        <SignOutButton />
      </header>
      <AdminDashboard initialContent={siteContent} />
    </main>
  );
}
