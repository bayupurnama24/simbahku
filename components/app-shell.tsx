"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, BarChart3, CheckSquare2, FileText, Menu, PlusCircle, X } from "lucide-react";
import { LogoutButton } from "@/components/logout-button";
import { KpuLogo } from "@/components/site-header";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/types";

export function AppShell({ user, mode, children }: { user: SessionUser; mode: "internal" | "admin"; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const base = "/" + mode;

  const isCreateBa = pathname === "/admin/berita-acara/create";
  const isDashboard = pathname === base + "/dashboard";
  const isBerita = !isCreateBa && pathname.startsWith(base + "/berita-acara");
  const isPoin = pathname.startsWith(base + "/poin");

  const side = (
    <>
      <div className="sidebar-brand">
        <span className="sidebar-logo-wrap">
          <KpuLogo className="sidebar-logo" />
        </span>
        <div className="leading-tight">
          <strong className="block text-sm font-bold text-white">KPU Kota Cirebon</strong>
          <span className="mt-0.5 block text-xs text-gray-400">
            {mode === "admin" ? "Panel Operator" : "Ruang Internal"}
          </span>
        </div>
      </div>

      <nav className="side-links" onClick={() => setOpen(false)}>
        <Link className={cn("side-link", isDashboard && "side-link-active")} href={base + "/dashboard"}>
          <BarChart3 size={16} />
          Dashboard
        </Link>
        <Link className={cn("side-link", isBerita && "side-link-active")} href={base + "/berita-acara"}>
          <FileText size={16} />
          Berita Acara
        </Link>
        <Link className={cn("side-link", isPoin && "side-link-active")} href={base + "/poin"}>
          <CheckSquare2 size={16} />
          Poin Rencana
        </Link>
        {mode === "admin" && (
          <Link className={cn("side-link", isCreateBa && "side-link-active")} href="/admin/berita-acara/create">
            <PlusCircle size={16} />
            Tambah Berita Acara
          </Link>
        )}
      </nav>

      <div className="mt-auto grid gap-1 border-t border-white/10 pt-3" onClick={() => setOpen(false)}>
        <Link className="side-link" href="/">
          <ArrowLeft size={16} />
          Halaman publik
        </Link>
        <LogoutButton />
      </div>
    </>
  );

  return (
    <div className="shell">
      <aside className="sidebar">{side}</aside>
      {open && (
        <>
          <button aria-label="Tutup menu" className="drawer-backdrop" onClick={() => setOpen(false)} />
          <aside className="sidebar drawer-sidebar">
            <button className="drawer-close" onClick={() => setOpen(false)}>
              <X size={18} />
            </button>
            {side}
          </aside>
        </>
      )}
      <div className="shell-main">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button aria-label="Buka menu" className="btn btn-secondary menu-btn px-2.5 py-2" onClick={() => setOpen(true)}>
              <Menu size={17} />
            </button>
            <strong className="text-sm font-bold text-gray-800">
              {mode === "admin" ? "Operator / Admin" : "Monitoring Internal"}
            </strong>
          </div>
          <div className="text-right leading-snug">
            <strong className="block text-xs font-bold text-gray-900">{user.name}</strong>
            <span className="muted block text-xs">{user.email}</span>
          </div>
        </header>
        <div className="shell-content">{children}</div>
      </div>
    </div>
  );
}
