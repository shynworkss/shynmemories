"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  CheckSquare,
  Settings,
  ExternalLink,
  Lock,
  LogOut,
} from "lucide-react";
import { ShynWordmark } from "@/components/invitation/ShynWordmark";

export function ClientShell({
  actorName,
  weddingSlug,
  coupleTitle,
  children,
}: {
  actorName: string;
  weddingSlug: string;
  coupleTitle: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    router.push("/client/login");
    router.refresh();
  };

  const navLinks = [
    { href: `/client/weddings/${weddingSlug}`, label: "Couple Hub", icon: Heart, exact: true },
    {
      href: `/client/weddings/${weddingSlug}/gallery-approval`,
      label: "Photo Approval",
      icon: CheckSquare,
    },
    {
      href: `/client/weddings/${weddingSlug}/settings`,
      label: "Privacy & Prints",
      icon: Settings,
    },
  ];

  return (
    <div className="min-h-dvh shyn-paper-surface text-[#342522]">
      <header className="sticky top-0 z-30 border-b border-[#E7D9C9] bg-[#FFFDF9]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <ShynWordmark href={`/client/weddings/${weddingSlug}`} compact />
            <span className="hidden rounded-full border border-[#D8C49B] bg-[#FAF7F2] px-2.5 py-0.5 text-[11px] font-medium text-[#682536] sm:inline-block">
              Couple Suite • {coupleTitle}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/w/${weddingSlug}`}
              target="_blank"
              className="hidden min-h-[38px] items-center gap-1.5 rounded-full border border-[#D8C49B] bg-[#FAF7F2] px-3.5 text-xs font-medium text-[#342522] hover:border-[#682536] sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Live Invitation
            </Link>
            <Link
              href={`/w/${weddingSlug}/memories`}
              target="_blank"
              className="hidden min-h-[38px] items-center gap-1.5 rounded-full bg-[#3B4A2F] px-3.5 text-xs font-medium text-[#FFFDF9] hover:bg-[#2C3823] sm:inline-flex"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Memories
            </Link>
            <span className="hidden text-xs text-[#6E625B] md:inline">{actorName}</span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E7D9C9] px-3 text-xs font-medium text-[#342522] hover:border-[#682536] hover:text-[#682536]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="Couple Suite navigation"
          className="mx-auto flex max-w-6xl gap-1.5 overflow-x-auto border-t border-[#E7D9C9]/70 px-4 py-2 sm:px-6"
        >
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === "/client" || pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#682536] text-[#FFFDF9]"
                    : "text-[#342522] hover:bg-[#FAF7F2]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
