"use client";

import { useId, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { ShynWordmark } from "./ShynWordmark";
import { AmbientSoundToggle } from "./AmbientSoundToggle";

interface NavItem {
  label: string;
  href: string;
}

export function InvitationHeader({
  weddingSlug,
  coupleTitle,
  showStory,
  hasSchedule,
}: {
  weddingSlug: string;
  coupleTitle: string;
  showStory: boolean;
  hasSchedule: boolean;
}) {
  const drawerRef = useRef<HTMLDialogElement>(null);
  const drawerId = useId();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems: NavItem[] = [
    ...(showStory ? [{ label: "Our Story", href: "#story" }] : []),
    { label: "Celebrations", href: "#celebrations" },
    ...(hasSchedule ? [{ label: "Schedule", href: "#schedule" }] : []),
    { label: "Venue", href: "#venue" },
    { label: "RSVP", href: "#rsvp" },
  ];

  const openDrawer = () => {
    setDrawerOpen(true);
    drawerRef.current?.showModal();
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    drawerRef.current?.close();
  };

  return (
    <>
      <a
        href="#main-invitation"
        className="visually-hidden fixed top-3 left-3 z-50 rounded-full bg-[#682536] px-4 py-2 text-sm font-medium text-[#FFF9F2] shadow-md"
      >
        Skip to invitation
      </a>

      <header className="sticky top-0 z-40 border-b border-[#E7D9C9]/60 bg-[#FAF7F2]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 sm:px-6">
          <ShynWordmark href={`/w/${weddingSlug}`} compact />

          <nav aria-label="Invitation sections" className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-[#342522] transition-colors hover:text-[#682536] py-2"
              >
                {item.label}
              </a>
            ))}
            <AmbientSoundToggle />
          </nav>

          <div className="flex items-center gap-1 md:hidden">
            <AmbientSoundToggle />
            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls={drawerId}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-[#682536] hover:bg-[#682536]/8"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={drawerRef}
        id={drawerId}
        aria-label={`${coupleTitle} menu`}
        onClose={() => setDrawerOpen(false)}
        onClick={(e) => {
          if (e.target === drawerRef.current) closeDrawer();
        }}
        className="shyn-drawer-dialog m-0 ml-auto h-dvh max-h-none w-[min(21rem,86dvw)] max-w-none border-l border-[#E7D9C9] bg-[#FFF9F2] p-0 text-[#342522] shadow-2xl"
      >
        <div className="flex h-full flex-col justify-between p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div>
            <div className="flex items-center justify-between border-b border-[#E7D9C9] pb-4">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-[#81746C]">
                  Wedding Menu
                </p>
                <p
                  className="text-2xl font-medium text-[#682536]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {coupleTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                autoFocus
                aria-label="Close navigation menu"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E7D9C9] text-[#682536]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile invitation navigation" className="mt-6">
              <ul className="space-y-1">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={closeDrawer}
                      className="flex min-h-[48px] items-center rounded-xl px-3 text-base font-medium text-[#342522] hover:bg-[#F8F0E7] hover:text-[#682536]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="border-t border-[#E7D9C9] pt-4">
            <p className="text-center text-[11px] uppercase tracking-[0.2em] text-[#81746C]">
              Crafted by SHYN Creative Agency
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
}
