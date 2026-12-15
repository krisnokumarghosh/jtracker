"use client";

import { Fragment, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar, Drawer, useOverlayState } from "@heroui/react";
import gsap from "gsap";
import { authClient } from "@/lib/auth-client";
import { errorToast } from "@/lib/toasts";
import {
  ArrowRightFromSquare,
  Bars,
  Briefcase,
  Calendar,
  Comment,
  FileText,
  Gear,
  Globe,
  House,
} from "@gravity-ui/icons";
import { ConfirmModal } from "./ConfirmModal";
import { NewApplicationModal } from "./NewApplicationModal";

/* ---------------- Config: route ar brand name ekhane change koro ---------------- */

const BRAND_NAME = "JTracker";

const MAIN_NAV = [
  { label: "Home", href: "/dashboard/home", icon: House },
  { label: "Applications", href: "/dashboard/applications", icon: Briefcase },
  { label: "Docs", href: "/dashboard/docs", icon: FileText },
  { label: "Interviews", href: "/dashboard/interviews", icon: Comment },
  { label: "Calendar", href: "/dashboard/calendar", icon: Calendar },
];

// Roj lage na, tai main menu theke alada, niche account-er upore thake
const BOTTOM_NAV = [{ label: "Settings", href: "/dashboard/settings", icon: Gear }];

// Mobile bottom bar e shudhu prothom 3 ta page. Onno page chaile ekhane change koro.
// Baki page gulo drawer ("Menu") er bhitore thakbe.
const MOBILE_NAV_ITEMS = MAIN_NAV.slice(0, 3);
const DRAWER_ONLY_ITEMS = [...MAIN_NAV.slice(3), ...BOTTOM_NAV];

/* ---------------- Styles & helpers ---------------- */

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40";

// Nav link ar logout, duitar-i same pill shape
const rowClass = `flex h-11 w-full items-center gap-3 rounded-full px-4 text-left text-sm font-medium transition-colors ${focusRing}`;

// Mobile bottom bar-er ekta tab
function tabClass(active: boolean) {
  return `flex h-full w-full cursor-pointer flex-col items-center gap-1 rounded-2xl py-2.5 text-[11px] font-medium transition-colors focus-visible:ring-inset ${focusRing} ${
    active ? "text-white" : "text-zinc-500 hover:text-zinc-200"
  }`;
}

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export type SidebarUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

function getDisplayName(user: SidebarUser) {
  return user.name?.trim() || user.email?.split("@")[0] || "Account";
}

/* ---------------- Brand, menu, avatar ar logout ---------------- */

function Brand() {
  return (
    <Link
      href="/"
      className={`rounded-lg text-xl font-semibold tracking-tight text-white ${focusRing}`}
    >
      {BRAND_NAME}
    </Link>
  );
}

function NavGroup({ items, pathname }: { items: typeof MAIN_NAV; pathname: string }) {
  const activeIndex = items.findIndex((item) => isActivePath(pathname, item.href));

  return (
    <div className="relative flex flex-col gap-1">
      {/* Active pill ta ek item theke arek item-e slide kore.
          Protita row 3rem: h-11 (2.75rem) + gap-1 (0.25rem) */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span
          className={`block h-11 rounded-full bg-white/10 transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none ${
            activeIndex === -1 ? "opacity-0" : ""
          }`}
          style={{ transform: `translateY(${Math.max(activeIndex, 0) * 3}rem)` }}
        />
      </span>

      {items.map(({ label, href, icon: ItemIcon }, index) => {
        const active = index === activeIndex;

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`${rowClass} relative ${
              active ? "text-white" : "text-zinc-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <ItemIcon className="h-4.5 w-4.5 shrink-0" />
            {label}
          </Link>
        );
      })}
    </div>
  );
}

function NavList({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Dashboard" className="flex flex-1 flex-col justify-between gap-6">
      <NavGroup items={MAIN_NAV} pathname={pathname} />
      <NavGroup items={BOTTOM_NAV} pathname={pathname} />
    </nav>
  );
}

// Google account-er chobi; na thakle ba load na hole initials
function UserAvatar({ user, size = "sm" }: { user: SidebarUser; size?: "sm" | "md" }) {
  return (
    <Avatar size={size} className="shrink-0 rounded-full">
      {user.image && <Avatar.Image src={user.image} alt="" referrerPolicy="no-referrer" />}
      <Avatar.Fallback className="text-black">{getInitials(getDisplayName(user))}</Avatar.Fallback>
    </Avatar>
  );
}

// Desktop menu-te ek row, mobile drawer-e puro width button, tai class ta baire theke ashe
function LogoutButton({ onClick, className }: { onClick: () => void; className: string }) {
  return (
    <button type="button" onClick={onClick} className={`cursor-pointer ${className}`}>
      <ArrowRightFromSquare className="h-4.5 w-4.5 shrink-0" />
      Log out
    </button>
  );
}

function LogoutConfirm({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const signOut = async () => {
    setSigningOut(true);

    // Internet na thakle signOut error ferot na diye throw kore
    const failed = await authClient.signOut().then(
      ({ error }) => !!error,
      () => true,
    );

    if (failed) {
      errorToast("Could not log out. Please try again.");
      setSigningOut(false);
      return;
    }

    // Login page asha porjonto popup ta loading obosthay thake
    router.push("/login");
    router.refresh();
  };

  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={signOut}
      isPending={signingOut}
      title="Log out?"
      description="You will need to sign in again to see your applications."
      confirmLabel="Log out"
    />
  );
}

/* ---------------- Desktop account menu (GSAP "orchestrated easeReverse" animation) ---------------- */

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
      <line
        className="um-bar-top"
        x1="2"
        y1="5"
        x2="14"
        y2="5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        className="um-bar-mid"
        x1="2"
        y1="8"
        x2="14"
        y2="8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        className="um-bar-bot"
        x1="2"
        y1="11"
        x2="14"
        y2="11"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function UserMenu({ user, onLogout }: { user: SidebarUser; onLogout: () => void }) {
  const panelId = useId();

  const [open, setOpen] = useState(false);

  const scope = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  const displayName = getDisplayName(user);

  // Timeline ekbar-i toiri hoy. Play = open, reverse = close.
  useEffect(() => {
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({ paused: true });

      timeline
        // icon: 3 bar -> X
        .to(
          ".um-bar-mid",
          { opacity: 0, duration: 0.15, ease: "power2.in", easeReverse: true },
          0,
        )
        .to(
          ".um-bar-top",
          {
            attr: { x1: 3, y1: 3, x2: 13, y2: 13 },
            duration: 0.28,
            ease: "power3.inOut",
          },
          0,
        )
        .to(
          ".um-bar-bot",
          {
            attr: { x1: 13, y1: 3, x2: 3, y2: 13 },
            duration: 0.28,
            ease: "power3.inOut",
          },
          0,
        )
        // backdrop
        .to(
          ".um-backdrop",
          { opacity: 1, duration: 0.3, ease: "power2.out" },
          0,
        )
        // panel: bouncy in, smooth out
        .from(
          ".um-panel",
          {
            autoAlpha: 0,
            yPercent: 10,
            scale: 0.6,
            duration: 0.8,
            transformOrigin: "bottom center",
            ease: "back.out(2)",
            easeReverse: "power3.out",
          },
          0.1,
        )
        // items: stagger
        .from(
          ".um-item",
          {
            opacity: 0,
            y: 6,
            duration: 0.32,
            ease: "power2.out",
            easeReverse: true,
            stagger: 0.05,
          },
          0.22,
        );

      tl.current = timeline;
    }, scope);

    return () => ctx.revert();
  }, []);

  const toggle = () => {
    const t = tl.current;
    if (!t) return;

    // reduced motion: animation ta prai instant kore dey
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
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

  return (
    <div ref={scope} className="relative">
      {/* backdrop: click korle dropdown bondho */}
      <div
        aria-hidden="true"
        onClick={toggle}
        className={`um-backdrop fixed inset-0 z-900 bg-black/50 opacity-0 backdrop-blur-[2px] ${
          open ? "pointer-events-auto" : "pointer-events-none"
        }`}
      />

      <div className="relative z-1000">
        {/* panel (trigger er upore khole) */}
        <div
          id={panelId}
          className="um-panel invisible absolute right-0 bottom-full left-0 mb-2 rounded-3xl border border-white/10 bg-[#1C1C1C] p-1.5 text-zinc-100 shadow-xl"
        >
          <div className="um-item px-4 pt-3 pb-2.5">
            <p className="text-xs text-zinc-500">Signed in as</p>
            <p className="mt-0.5 truncate text-sm font-medium">{user.email ?? "No email"}</p>
          </div>
          <LogoutButton
            onClick={onLogout}
            className={`um-item ${rowClass} text-red-400 hover:bg-red-400/10 hover:text-red-300`}
          />
        </div>

        {/* trigger button */}
        <button
          ref={triggerRef}
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-haspopup="true"
          aria-controls={panelId}
          aria-label={open ? "Close account menu" : "Open account menu"}
          className={`flex w-full cursor-pointer items-center gap-3 rounded-full bg-[#1C1C1C] py-2 pr-4 pl-2.5 text-left transition-colors hover:bg-[#282828] ${focusRing}`}
        >
          <UserAvatar user={user} />
          <span className="min-w-0 flex-1 truncate text-sm font-medium">{displayName}</span>
          <BarsIcon size={16} className="text-zinc-400" />
        </button>
      </div>
    </div>
  );
}

/* ---------------- Mobile: Menu tab ar niche theke otha drawer ---------------- */

const drawerRowClass = `flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-colors ${focusRing}`;

function MobileMenu({
  user,
  pathname,
  onLogout,
}: {
  user: SidebarUser;
  pathname: string;
  onLogout: () => void;
}) {
  const state = useOverlayState();

  // Bottom bar e na thaka page (jemon Settings) active thakle Menu tab ta highlight hobe
  const hasHiddenActive = DRAWER_ONLY_ITEMS.some((i) => isActivePath(pathname, i.href));

  return (
    <>
      <button
        type="button"
        onClick={state.open}
        aria-haspopup="dialog"
        aria-expanded={state.isOpen}
        aria-label="Open menu"
        className={tabClass(state.isOpen || hasHiddenActive)}
      >
        <Bars className="h-5 w-5" />
        Menu
      </button>

      <Drawer state={state}>
        <Drawer.Backdrop className="bg-black/50 backdrop-blur-sm">
          <Drawer.Content placement="bottom">
            <Drawer.Dialog
              aria-label="Menu"
              className="overflow-y-auto rounded-t-3xl border-t border-white/10 bg-[#1C1C1C] p-5 pb-[max(2rem,env(safe-area-inset-bottom))] text-zinc-100"
            >
              <div className="mb-4 flex items-center justify-between">
                <Brand />
                <Drawer.CloseTrigger
                  aria-label="Close menu"
                  className="static h-9 w-9 rounded-full bg-white/10 text-white hover:bg-white/15"
                />
              </div>

              <nav aria-label="More pages" className="mb-4 flex flex-col gap-1.5">
                {DRAWER_ONLY_ITEMS.map(({ label, href, icon: ItemIcon }) => {
                  const active = isActivePath(pathname, href);

                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={state.close}
                      aria-current={active ? "page" : undefined}
                      className={`${drawerRowClass} ${
                        active ? "bg-white/10 text-white" : "text-zinc-300 active:bg-white/5"
                      }`}
                    >
                      <ItemIcon
                        className={`h-4.5 w-4.5 shrink-0 ${active ? "text-white" : "text-zinc-500"}`}
                      />
                      {label}
                    </Link>
                  );
                })}

                {/* "Home" mane dashboard-er Home, tai landing page-er nam alada */}
                <Link
                  href="/"
                  onClick={state.close}
                  className={`${drawerRowClass} text-zinc-300 active:bg-white/5`}
                >
                  <Globe className="h-4.5 w-4.5 shrink-0 text-zinc-500" />
                  Back to website
                </Link>
              </nav>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="flex items-center gap-3">
                  <UserAvatar user={user} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {getDisplayName(user)}
                    </p>
                    <p className="truncate text-xs text-zinc-400">{user.email ?? "No email"}</p>
                  </div>
                </div>
                <LogoutButton
                  onClick={onLogout}
                  className={`mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white/10 text-sm font-medium text-white transition-colors hover:bg-white hover:text-[#141414] ${focusRing}`}
                />
              </div>
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      </Drawer>
    </>
  );
}

/* ---------------- Sidebar (desktop) + bottom bar (mobile) ---------------- */

export function DashboardSidebar({ user }: { user: SidebarUser }) {
  const pathname = usePathname();
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const askLogout = () => setConfirmingLogout(true);

  return (
    <>
      {/* Desktop sidebar: page-er card gulor motoi ekta bhasha panel.
          left-3 + w-61 = 16rem, layout-er md:pl-64 er soman */}
      <aside className="fixed inset-y-3 left-3 z-40 hidden w-61 flex-col rounded-[28px] border border-white/10 bg-[#1C1C1C] p-2.5 text-zinc-100 md:flex">
        <div className="mb-2 flex h-14 shrink-0 items-center px-4">
          <Brand />
        </div>

        <NewApplicationModal variant="sidebar" />

        {/* Choto height-er screen-e (jemon phone landscape) shudhu menu ta scroll kore.
            -mx-1 px-1: jate focus ring kete na jay */}
        <div className="-mx-1 mt-3 flex min-h-0 flex-1 flex-col overflow-y-auto px-1 py-1 [scrollbar-color:rgb(255_255_255/0.15)_transparent] [scrollbar-width:thin]">
          <NavList pathname={pathname} />
        </div>

        <div className="mt-1 border-t border-white/10 pt-2">
          <UserMenu user={user} onLogout={askLogout} />
        </div>
      </aside>

      {/* Mobile bottom bar: 3 ta page, majhe New application, sheshe Menu (drawer) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#141414] pb-[env(safe-area-inset-bottom)] text-zinc-100 md:hidden">
        <div className="grid grid-cols-5">
          <nav aria-label="Dashboard" className="contents">
            {MOBILE_NAV_ITEMS.map(({ label, href, icon: ItemIcon }, index) => {
              const active = isActivePath(pathname, href);

              return (
                <Fragment key={href}>
                  {/* Prothom 2 ta page-er por, mane bar-er thik majhkhane */}
                  {index === 2 && (
                    <div className="flex items-center justify-center">
                      <NewApplicationModal variant="tab" />
                    </div>
                  )}
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={tabClass(active)}
                  >
                    <ItemIcon className="h-5 w-5" />
                    {label}
                  </Link>
                </Fragment>
              );
            })}
          </nav>

          <MobileMenu user={user} pathname={pathname} onLogout={askLogout} />
        </div>
      </div>

      {/* Drawer-er baire: bhitore thakle popup-e swipe korle pichoner drawer ta nore jeto */}
      <LogoutConfirm isOpen={confirmingLogout} onClose={() => setConfirmingLogout(false)} />
    </>
  );
}
