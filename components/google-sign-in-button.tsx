"use client";

import { signIn } from "next-auth/react";
import { LogIn } from "lucide-react";

export function GoogleSignInButton() {
  return (
    <button
      className="button button-primary"
      onClick={() => signIn("google", { callbackUrl: "/admin" })}
      type="button"
    >
      <LogIn aria-hidden="true" size={18} />
      Entrar com Google
    </button>
  );
}
