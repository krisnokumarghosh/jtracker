"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const NAV_LINKS = [
  { label: "Claude", href: "/#claude" },
  { label: "Dashboard", href: "/#dashboard" },
  { label: "How it works", href: "/#how-it-works" },
];

// Project CTA style: white pill, medium label, dark ink.
const navCta =
  "inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-white " +
  "px-4 text-sm font-medium text-black transition-colors duration-200 hover:bg-neutral-200 " +
  "active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 " +
  "focus-visible:ring-offset-[#141414] focus-visible:outline-none lg:px-6 lg:text-base";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  // Close the mobile menu with Escape, or as soon as the desktop nav appears.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 620px)");
    const onBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onBreakpoint);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onBreakpoint);
    };
  }, [open]);

  return (
    <header className="absolute inset-x-0 top-0 z-50 pt-[max(12px,env(safe-area-inset-top))] min-[620px]:pt-5">
      <div className="w-full px-6 min-[620px]:px-7">
        <nav
          aria-label="Main navigation"
          className="relative flex h-11 items-center justify-between min-[620px]:h-10"
        >
          {/* Brand */}
          <Link
            href="/"
            aria-label="JTracker home"
            className="relative z-10 inline-flex shrink-0 items-center text-white focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#141414] focus-visible:outline-none"
          >
            <span className="text-lg leading-none font-semibold tracking-tight">
              JTracker
            </span>
          </Link>

          {/* Desktop links, centred in the nav */}
          <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 text-sm leading-normal font-medium whitespace-nowrap text-white/70 min-[620px]:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors duration-200 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-4 focus-visible:ring-offset-[#141414] focus-visible:outline-none"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden shrink-0 min-[620px]:block">
            <Link href="/dashboard/home" className={navCta}>
              Get started
            </Link>
          </div>

          {/* Mobile menu trigger */}
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition duration-200 hover:bg-white/15 active:scale-95 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] focus-visible:outline-none min-[620px]:hidden"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {open ? (
                <>
                  <path d="M6 6L18 18" />
                  <path d="M18 6L6 18" />
                </>
              ) : (
                <>
                  <path d="M4 5L20 5" />
                  <path d="M4 12L20 12" />
                  <path d="M4 19L20 19" />
                </>
              )}
            </svg>
          </button>

          {/* Mobile menu panel */}
          {open && (
            <div
              id="mobile-nav"
              className="absolute inset-x-0 top-[calc(100%+10px)] rounded-2xl border border-white/10 bg-[#1c1c1c]/95 p-2 shadow-2xl shadow-black/50 backdrop-blur-xl min-[620px]:hidden"
            >
              <div className="flex flex-col">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex h-12 items-center rounded-xl px-4 text-base font-medium tracking-tight text-white/80 transition-colors duration-200 hover:bg-white/[0.06] hover:text-white focus-visible:bg-white/[0.06] focus-visible:text-white focus-visible:outline-none"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <Link
                href="/dashboard/home"
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex h-12 w-full items-center justify-center rounded-full bg-white px-6 text-base font-semibold tracking-tight text-black transition-colors duration-200 hover:bg-neutral-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1c1c1c] focus-visible:outline-none"
              >
                Get started
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
