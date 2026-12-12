"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  return (
    <button className="icon-button" onClick={() => signOut({ callbackUrl: "/" })} type="button">
      <LogOut aria-hidden="true" size={18} />
      <span>Sair</span>
    </button>
  );
}
