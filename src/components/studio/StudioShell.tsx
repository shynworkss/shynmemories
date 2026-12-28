"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  HeartHandshake,
  Users,
  ScrollText,
  LogOut,
  PlusCircle,
} from "lucide-react";
import { ShynWordmark } from "@/components/invitation/ShynWordmark";
import type { StaffRole } from "@/types/wedding";

export function StudioShell({
  actorName,
  staffRole,
  isSupabaseConfigured,
  children,
}: {
  actorName: string;
  staffRole: StaffRole;
  isSupabaseConfigured: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    router.push("/studio/login");
    router.refresh();
  };

  const navLinks = [
    { href: "/studio", label: "Overview", icon: LayoutDashboard },
    { href: "/studio/weddings", label: "Weddings", icon: HeartHandshake },
    { href: "/studio/weddings/new", label: "New Wedding", icon: PlusCircle },
    { href: "/studio/team", label: "Team", icon: Users },
    { href: "/studio/audit-log", label: "Audit Log", icon: ScrollText },
  ];

  return (
    <div className="min-h-dvh bg-[#F8F0E7] text-[#342522]">
      <header className="sticky top-0 z-30 border-b border-[#E7D9C9] bg-[#FFF9F2]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <ShynWordmark href="/studio" compact />
            <span className="hidden rounded-full border border-[#D8C49B] bg-[#F8F0E7] px-2.5 py-0.5 text-[11px] font-medium text-[#682536] sm:inline-block">
              Studio Admin
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`hidden rounded-full px-2.5 py-1 text-[11px] font-medium md:inline-block ${
                isSupabaseConfigured
                  ? "bg-[#ECF0E8] text-[#3E5236]"
                  : "bg-[#FBF1D4] text-[#6E5110]"
              }`}
            >
              {isSupabaseConfigured ? "Supabase Connected" : "Local Demo Store"}
            </span>
            <span className="text-xs text-[#6E625B] hidden sm:inline">
              {actorName} ({staffRole.replace("_", " ")})
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E7D9C9] px-3.5 text-xs font-medium text-[#342522] hover:border-[#682536] hover:text-[#682536]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>

        <nav
          aria-label="Studio navigation"
          className="mx-auto flex max-w-7xl gap-1 overflow-x-auto border-t border-[#E7D9C9]/70 px-4 py-2 sm:px-6"
        >
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/studio"
                ? pathname === "/studio"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full px-3.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#682536] text-[#FFF9F2]"
                    : "text-[#342522] hover:bg-[#F8F0E7]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
