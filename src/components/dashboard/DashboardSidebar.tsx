"use client";

import { Fragment, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar, Drawer, useOverlayState } from "@heroui/react";
import gsap from "gsap";
import { authClient } from "@/lib/auth-client";
import {
  ArrowRightFromSquare,
  Bars,
  Briefcase,
  Calendar,
  Comment,
  Gear,
  House,
} from "@gravity-ui/icons";
import LogoLight from "../logoLight";
import { NewApplicationModal } from "./NewApplicationModal";

/* ---------------- Config: route ar brand name ekhane change koro ---------------- */

const BRAND_NAME = "JTracker";

const MAIN_NAV = [
  { label: "Home", href: "/dashboard/home", icon: House },
  { label: "Applications", href: "/dashboard/applications", icon: Briefcase },
  { label: "Interviews", href: "/dashboard/interviews", icon: Comment },
  { label: "Calendar", href: "/dashboard/calendar", icon: Calendar },
];

// Roj lage na, tai main menu theke alada, niche account-er upore thake
const BOTTOM_NAV = [{ label: "Settings", href: "/dashboard/settings", icon: Gear }];

// Mobile bottom bar e shudhu prothom 3 ta page. Onno page chaile ekhane change koro.
// Shob page gulo mobile drawer ("Menu") er bhitore thakbe.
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

/* ---------------- Shared: desktop sidebar ar mobile drawer duijayga-tei lage ---------------- */

function Brand() {
  return (
    <Link
      href="/"
      className={` rounded-lg text-xl font-semibold tracking-tight text-white ${focusRing}`}
    >
      {BRAND_NAME}
    </Link>
  );
}

type NavProps = {
  pathname: string;
  itemClassName?: string;
  onNavigate?: () => void;
};

function NavGroup({
  items,
  pathname,
  itemClassName = "",
  onNavigate,
}: NavProps & { items: typeof MAIN_NAV }) {
  const activeIndex = items.findIndex((item) => isActivePath(pathname, item.href));

  return (
    <div className="relative flex flex-col gap-1">
      {/* Active pill ta ek item theke arek item-e slide kore.
          Protita row 3rem: h-11 (2.75rem) + gap-1 (0.25rem) */}
      <span aria-hidden="true" className={`pointer-events-none absolute inset-0 ${itemClassName}`}>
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
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`${rowClass} relative ${itemClassName} ${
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

function NavList(props: NavProps) {
  return (
    <nav aria-label="Dashboard" className="flex flex-1 flex-col justify-between gap-6">
      <NavGroup items={MAIN_NAV} {...props} />
      <NavGroup items={BOTTOM_NAV} {...props} />
    </nav>
  );
}

// Google account-er chobi; na thakle ba load na hole initials
function UserAvatar({ user }: { user: SidebarUser }) {
  return (
    <Avatar size="sm">
      {user.image && <Avatar.Image src={user.image} alt="" referrerPolicy="no-referrer" />}
      <Avatar.Fallback className="text-black">{getInitials(getDisplayName(user))}</Avatar.Fallback>
    </Avatar>
  );
}

function LogoutButton({ className = "" }: { className?: string }) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const signOut = async () => {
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

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={signingOut}
      className={`${rowClass} ${className} cursor-pointer text-red-400 hover:bg-red-400/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-60`}
    >
      <ArrowRightFromSquare className="h-4.5 w-4.5 shrink-0" />
      {signingOut ? "Logging out..." : "Log out"}
    </button>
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

function UserMenu({ user }: { user: SidebarUser }) {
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
          <LogoutButton className="um-item" />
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

/* ---------------- Mobile drawer (HeroUI Drawer, left side) ---------------- */

// Drawer er content shudhu open hole mount hoy, tai ei effect protibar
// drawer khulle ekbar kore cholbe (nav item gulo ek ek kore slide in hobe).
function DrawerContent({
  user,
  pathname,
  onNavigate,
}: {
  user: SidebarUser;
  pathname: string;
  onNavigate: () => void;
}) {
  const scope = useRef<HTMLDivElement>(null);
  const displayName = getDisplayName(user);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      // nav item: bam theke slide in, ek ek kore
      gsap.fromTo(
        ".dm-item",
        { opacity: 0, x: -18 },
        {
          opacity: 1,
          x: 0,
          duration: 0.45,
          ease: "power3.out",
          stagger: 0.06,
          delay: 0.12,
          clearProps: "opacity,transform",
        },
      );

      // footer: niche theke uthe ashe
      gsap.fromTo(
        ".dm-footer",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: "power3.out",
          delay: 0.35,
          clearProps: "opacity,transform",
        },
      );
    }, scope);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={scope} className="flex h-full min-h-0 flex-col">
      <Drawer.Header className="h-16 shrink-0 flex-row items-center px-7">
        <Drawer.Heading>
          <Brand />
        </Drawer.Heading>
      </Drawer.Header>

      <Drawer.Body className="m-0 flex flex-col px-3 py-2">
        <NavList pathname={pathname} itemClassName="dm-item" onNavigate={onNavigate} />
      </Drawer.Body>

      <Drawer.Footer className="dm-footer mt-0 flex-col items-stretch gap-1 border-t border-white/10 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-3 px-4 py-2">
          <UserAvatar user={user} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{displayName}</p>
            <p className="truncate text-xs text-zinc-500">{user.email ?? "No email"}</p>
          </div>
        </div>
        <LogoutButton />
      </Drawer.Footer>
    </div>
  );
}

function MobileMenuDrawer({ user }: { user: SidebarUser }) {
  const pathname = usePathname();
  const state = useOverlayState();

  // Bottom bar e na thaka page (jemon Calendar) active thakle Menu button highlight hobe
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
        <Drawer.Backdrop variant="blur" className="bg-black/60 backdrop-blur-[3px]">
          <Drawer.Content placement="left">
            <Drawer.Dialog
              aria-label="Navigation menu"
              className="h-full w-[85vw] max-w-75 border-r border-white/10 bg-[#141414] p-0 text-zinc-100 shadow-2xl shadow-black/60"
            >
              <Drawer.CloseTrigger className="top-3.5 h-9 w-9 rounded-full bg-white/6 text-zinc-300 hover:bg-white/10 hover:text-white" />
              <DrawerContent user={user} pathname={pathname} onNavigate={state.close} />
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
          <UserMenu user={user} />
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

          <MobileMenuDrawer user={user} />
        </div>
      </div>
    </>
  );
}
