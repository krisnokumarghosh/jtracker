"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar } from "@heroui/react";
import gsap from "gsap";
import { authClient } from "@/lib/auth-client";

/* ------------------------------------------------------------------ */
/* Config: ekhane tomar route ar brand name change koro                */
/* ------------------------------------------------------------------ */

const BRAND_NAME = "JTracker";
const NEW_APPLICATION_HREF = "/dashboard/applications/new";

/* ------------------------------------------------------------------ */
/* Icons (extra package lagbe na)                                      */
/* ------------------------------------------------------------------ */

function Icon({
  children,
  className = "h-4.5 w-4.5",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const HomeIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V21h14V9.5" />
  </Icon>
);

const BriefcaseIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <path d="M3 13h18" />
  </Icon>
);

const ChatIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
  </Icon>
);

const CalendarIcon = ({ className }: { className?: string }) => (
  <Icon className={className}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Icon>
);

const PlusIcon = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);

const LogoutIcon = () => (
  <Icon>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="M16 17l5-5-5-5M21 12H9" />
  </Icon>
);

/* ------------------------------------------------------------------ */
/* Nav                                                                 */
/* ------------------------------------------------------------------ */

const NAV_ITEMS = [
  { label: "Home", href: "/dashboard/home", icon: HomeIcon },
  { label: "Applications", href: "/dashboard/applications", icon: BriefcaseIcon },
  { label: "Interviews", href: "/dashboard/interviews", icon: ChatIcon },
  { label: "Calendar", href: "/dashboard/calendar", icon: CalendarIcon },
];

// Mobile bottom bar e shudhu prothom 3 ta page. Onno page chaile ekhane change koro.
const MOBILE_NAV_ITEMS = NAV_ITEMS.slice(0, 3);
// Baki page gulo mobile e dropdown ("Menu") er bhitore dekhabe.
const MOBILE_EXTRA_NAV_ITEMS = NAV_ITEMS.slice(3);

type NavItem = (typeof NAV_ITEMS)[number];

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/* ------------------------------------------------------------------ */
/* User dropdown (GSAP "orchestrated easeReverse" animation)           */
/* ------------------------------------------------------------------ */

// 3 bar icon, open korle GSAP diye X hoye jay
function BarsIcon({ size, className }: { size: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 overflow-visible ${className ?? ""}`}
    >
      <line className="um-bar-top" x1="2" y1="5" x2="14" y2="5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line className="um-bar-mid" x1="2" y1="8" x2="14" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line className="um-bar-bot" x1="2" y1="11" x2="14" y2="11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export type SidebarUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

type UserMenuProps = {
  user: SidebarUser;
  // sidebar: desktop e puro width er button (avatar + name)
  // compact: mobile bottom bar e "Menu" button (icon + label)
  variant: "sidebar" | "compact";
  // mobile e dropdown er bhitore je extra page gulo dekhabe
  links?: NavItem[];
};

function UserMenu({ user, variant, links = [] }: UserMenuProps) {
  const router = useRouter();
  const pathname = usePathname();
  const panelId = useId();
  const isCompact = variant === "compact";

  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const scope = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  const displayName =
    user.name?.trim() || user.email?.split("@")[0] || "Account";

  // Timeline ekbar-i toiri hoy. Play = open, reverse = close.
  useEffect(() => {
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({ paused: true });

      timeline
        // icon: 3 bar -> X
        .to(".um-bar-mid", { opacity: 0, duration: 0.15, ease: "power2.in", easeReverse: true }, 0)
        .to(".um-bar-top", { attr: { x1: 3, y1: 3, x2: 13, y2: 13 }, duration: 0.28, ease: "power3.inOut" }, 0)
        .to(".um-bar-bot", { attr: { x1: 13, y1: 3, x2: 3, y2: 13 }, duration: 0.28, ease: "power3.inOut" }, 0)
        // backdrop
        .to(".um-backdrop", { opacity: 1, duration: 0.3, ease: "power2.out" }, 0)
        // panel: bouncy in, smooth out
        .from(
          ".um-panel",
          {
            autoAlpha: 0,
            yPercent: 10,
            scale: 0.6,
            duration: 0.8,
            transformOrigin: isCompact ? "bottom right" : "bottom center",
            ease: "back.out(2)",
            easeReverse: "power3.out",
          },
          0.1,
        )
        // items: stagger
        .from(
          ".um-item",
          { opacity: 0, y: 6, duration: 0.32, ease: "power2.out", easeReverse: true, stagger: 0.05 },
          0.22,
        );

      tl.current = timeline;
    }, scope);

    return () => ctx.revert();
  }, [isCompact]);

  const toggle = () => {
    const t = tl.current;
    if (!t) return;

    // reduced motion: animation ta prai instant kore dey
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.timeScale(reduced ? 50 : 1);

    if (open) t.reverse();
    else t.play();
    setOpen(!open);
  };

  // Escape diye bondho
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        tl.current?.reverse();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);

    const { error } = await authClient.signOut();

    if (error) {
      console.log("signOut error:", error);
      setSigningOut(false);
      return;
    }

    router.push("/login");
    router.refresh();
  };

  const itemBase =
    "um-item flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm transition-colors";

  const avatar = (
    <Avatar size="sm" >
      <Avatar.Fallback className=" text-black">
        {getInitials(displayName)}
      </Avatar.Fallback>
    </Avatar>
  );

  return (
    <div ref={scope} className={`relative ${isCompact ? "w-full" : ""}`}>
      {/* backdrop: click korle dropdown bondho */}
      <div
        aria-hidden="true"
        onClick={toggle}
        className={`um-backdrop fixed inset-0 z-900 bg-black/50 opacity-0 backdrop-blur-[2px] ${
          open ? "pointer-events-auto" : "pointer-events-none"
        }`}
      />

      <div className={`relative z-1000 ${isCompact ? "h-full" : ""}`}>
        {/* panel (trigger er upore khole) */}
        <div
          id={panelId}
          className={`um-panel invisible absolute bottom-full overflow-hidden rounded-2xl border border-white/10 bg-[#1c1c1c] p-1.5 text-zinc-100 shadow-xl ${
            isCompact ? "right-0 mb-3 w-64" : "left-0 right-0 mb-2"
          }`}
        >
          <div className="divide-y divide-white/10">
            {/* baki page gulo (mobile) */}
            {links.map(({ label, href, icon: ItemIcon }) => {
              const active = isActivePath(pathname, href);

              return (
                <Link
                  key={href}
                  href={href}
                  onClick={toggle}
                  aria-current={active ? "page" : undefined}
                  className={`${itemBase} ${
                    active ? "text-white" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <ItemIcon />
                  {label}
                </Link>
              );
            })}

            {/* email */}
            <div className={`${itemBase} flex-col items-start gap-0.5`}>
              <span className="text-xs text-zinc-400">Signed in as</span>
              <span className="w-full truncate font-medium">
                {user.email ?? "No email"}
              </span>
            </div>

            {/* logout */}
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className={`${itemBase} text-red-400 hover:text-red-300 disabled:opacity-60`}
            >
              <LogoutIcon />
              {signingOut ? "Logging out..." : "Log out"}
            </button>
          </div>
        </div>

        {/* trigger button */}
        {isCompact ? (
          <button
            ref={triggerRef}
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-haspopup="true"
            aria-controls={panelId}
            aria-label={open ? "Close menu" : "Open menu"}
            className={`flex h-full w-full flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/40 ${
              open || links.some((l) => isActivePath(pathname, l.href))
                ? "text-white"
                : "text-zinc-500 hover:text-zinc-200"
            }`}
          >
            <span className="flex h-5 w-5 items-center justify-center">
              <BarsIcon size={18} />
            </span>
            Menu
          </button>
        ) : (
          <button
            ref={triggerRef}
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-haspopup="true"
            aria-controls={panelId}
            aria-label={open ? "Close account menu" : "Open account menu"}
            className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-[#141414] p-2 text-left transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            {avatar}
            <span className="min-w-0 flex-1 truncate text-sm font-medium">
              {displayName}
            </span>
            <BarsIcon size={16} className="mr-1 text-zinc-400" />
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sidebar (desktop) + bottom bar (mobile)                             */
/* ------------------------------------------------------------------ */

export function DashboardSidebar({ user }: { user: SidebarUser }) {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/10 bg-[#141414] px-4 py-5 text-zinc-100 md:flex">
        {/* brand */}
        <Link
          href="/"
          className="px-2 text-xl font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          {BRAND_NAME}
        </Link>

        {/* new application */}
        <Link
          href={NEW_APPLICATION_HREF}
          className="mt-6 flex h-10 items-center justify-center gap-2 rounded-xl bg-white text-sm font-medium text-[#141414] transition-colors hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414]"
        >
          <PlusIcon />
          New application
        </Link>

        {/* nav */}
        <nav aria-label="Dashboard" className="mt-6 flex flex-col gap-1">
          {NAV_ITEMS.map(({ label, href, icon: ItemIcon }) => {
            const active = isActivePath(pathname, href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                  active
                    ? "bg-white/10 text-white"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <ItemIcon />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* user dropdown */}
        <div className="mt-auto">
          <UserMenu user={user} variant="sidebar" />
        </div>
      </aside>

      {/* Mobile bottom bar: 3 ta page + user dropdown button */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#141414] pb-[env(safe-area-inset-bottom)] text-zinc-100 md:hidden">
        <div className="grid grid-cols-4">
          <nav aria-label="Dashboard" className="contents">
            {MOBILE_NAV_ITEMS.map(({ label, href, icon: ItemIcon }) => {
              const active = isActivePath(pathname, href);

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/40 ${
                    active ? "text-white" : "text-zinc-500 hover:text-zinc-200"
                  }`}
                >
                  <ItemIcon className="h-5 w-5" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <UserMenu
            user={user}
            variant="compact"
            links={MOBILE_EXTRA_NAV_ITEMS}
          />
        </div>
      </div>
    </>
  );
}