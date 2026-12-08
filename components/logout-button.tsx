"use client";

import { LogOut } from "lucide-react";

export function LogoutButton() {
  return (
    <button
      type="button"
      className="side-link w-full text-red-200 hover:text-white"
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        location.href = "/login";
      }}
    >
      <LogOut size={16} />
      Keluar
    </button>
  );
}
