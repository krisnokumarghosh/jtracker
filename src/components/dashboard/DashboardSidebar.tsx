"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar, Drawer, useOverlayState } from "@heroui/react";
import gsap from "gsap";
import { authClient } from "@/lib/auth-client";
import {
  ArrowRightFromSquare,
  Bars,
  BriefcaseFill,
  Calendar,
  CommentFill,
  Gear,
  HouseFill,
} from "@gravity-ui/icons";
import { NewApplicationModal } from "./NewApplicationModal";

/* ------------------------------------------------------------------ */
/* Config: ekhane tomar route ar brand name change koro                */
/* ------------------------------------------------------------------ */

const BRAND_NAME = "JTracker";

/* ------------------------------------------------------------------ */
/* Icons (extra package lagbe na)                                      */
/* ------------------------------------------------------------------ */

const HomeIcon = ({ className }: { className?: string }) => (
  <HouseFill className={className} />
);

const BriefcaseIcon = ({ className }: { className?: string }) => (
  <BriefcaseFill className={className} />
);

const ChatIcon = ({ className }: { className?: string }) => (
  <CommentFill className={className} />
);

const CalendarIcon = ({ className }: { className?: string }) => (
  <Calendar className={className} />
);

const LogoutIcon = ({ className }: { className?: string }) => (
  <ArrowRightFromSquare className={className} />
);

const SettingsIcon = ({ className }: { className?: string }) => (
  <Gear className={className} />
);

/* ------------------------------------------------------------------ */
/* Nav                                                                 */
/* ------------------------------------------------------------------ */

const NAV_ITEMS = [
  { label: "Home", href: "/dashboard/home", icon: HomeIcon },
  {
    label: "Applications",
    href: "/dashboard/applications",
    icon: BriefcaseIcon,
  },
  { label: "Interviews", href: "/dashboard/interviews", icon: ChatIcon },
  { label: "Calendar", href: "/dashboard/calendar", icon: CalendarIcon },
  { label: "Settings", href: "/dashboard/settings", icon: SettingsIcon },
];

// Mobile bottom bar e shudhu prothom 3 ta page. Onno page chaile ekhane change koro.
// Shob page gulo mobile drawer ("Menu") er bhitore thakbe.
const MOBILE_NAV_ITEMS = NAV_ITEMS.slice(0, 3);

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

// Desktop dropdown ar mobile drawer, duto jaygatei same logout logic
function useSignOut() {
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

  return { signingOut, signOut };
}

/* ------------------------------------------------------------------ */
/* Desktop user dropdown (GSAP "orchestrated easeReverse" animation)   */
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
  const { signingOut, signOut } = useSignOut();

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

  const itemBase =
    "um-item flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm transition-colors";

  return (
    <div ref={scope} className="relative">
      {/* backdrop: click korle dropdown bondho */}
      <div
        aria-hidden="true"
        onClick={toggle}
        className={`um-backdrop fixed inset-0 z-900 bg-black/50 opacity-0 backdrop-blur-[2px] ${open ? "pointer-events-auto" : "pointer-events-none"
          }`}
      />

      <div className="relative z-1000">
        {/* panel (trigger er upore khole) */}
        <div
          id={panelId}
          className="um-panel invisible absolute bottom-full left-0 right-0 mb-2 overflow-hidden rounded-2xl border border-white/10 bg-[#1c1c1c] p-1.5 text-zinc-100 shadow-xl"
        >
          <div className="divide-y divide-white/10">
            <Link href={"/"} className="block w-full pb-1.5">
              <h1 className="block w-full rounded-lg px-3 py-2.5 text-left text-sm text-white transition-colors hover:bg-white/5 hover:text-white">
                jTracker
              </h1>
            </Link>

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
              onClick={signOut}
              disabled={signingOut}
              className={`${itemBase} text-red-400 hover:text-red-300 disabled:opacity-60`}
            >
              <LogoutIcon />
              {signingOut ? "Logging out..." : "Log out"}
            </button>
          </div>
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
          className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-[#141414] p-2 text-left transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <Avatar size="sm">
            <Avatar.Fallback className=" text-black">
              {getInitials(displayName)}
            </Avatar.Fallback>
          </Avatar>
          <span className="min-w-0 flex-1 truncate text-sm font-medium">
            {displayName}
          </span>
          <BarsIcon size={16} className="mr-1 text-zinc-400" />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile drawer (HeroUI Drawer, left side)                            */
/* ------------------------------------------------------------------ */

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
  const { signingOut, signOut } = useSignOut();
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
      {/* Header: logo + brand + close */}
      <Drawer.Header className="flex items-center border-b border-white/10 px-5 py-4 pr-14">
        <Drawer.Heading className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white">
          <Link href={"/"}>
            {BRAND_NAME}
          </Link>
        </Drawer.Heading>
      </Drawer.Header>

      {/* Nav */}
      <Drawer.Body className="flex-1 overflow-y-auto px-3 py-4">
        <p className="dm-item mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          Menu
        </p>

        <nav aria-label="Dashboard" className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ label, href, icon: ItemIcon }) => {
            const active = isActivePath(pathname, href);

            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`dm-item group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-white/40 ${active
                    ? "bg-white/10 text-white"
                    : "text-zinc-300 hover:bg-white/5 hover:text-white"
                  }`}
              >
                {/* active indicator */}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-1/2 h-5 w-0.75 -translate-y-1/2 rounded-r-full bg-white transition-all duration-200 ${active ? "opacity-100" : "h-0 opacity-0"
                    }`}
                />
                <ItemIcon className="h-4.5 w-4.5 shrink-0 transition-transform duration-150 group-hover:scale-110" />
                <span className="flex-1">{label}</span>
              </Link>
            );
          })}
        </nav>
      </Drawer.Body>

      {/* Footer: user + logout */}
      <Drawer.Footer className="dm-footer flex flex-col gap-2 border-t border-white/10 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/3 p-2.5">
          <Avatar size="sm">
            <Avatar.Fallback className="text-black">
              {getInitials(displayName)}
            </Avatar.Fallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">
              {displayName}
            </p>
            <p className="truncate text-xs text-zinc-500">
              {user.email ?? "No email"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/10 text-sm font-medium text-red-400 outline-none transition-all duration-150 hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-300 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-red-400/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogoutIcon className="h-4 w-4" />
          {signingOut ? "Logging out..." : "Log out"}
        </button>
      </Drawer.Footer>
    </div>
  );
}

function MobileMenuDrawer({ user }: { user: SidebarUser }) {
  const pathname = usePathname();
  const state = useOverlayState();

  // Bottom bar e na thaka page (jemon Calendar) active thakle Menu button highlight hobe
  const hasHiddenActive = NAV_ITEMS.slice(MOBILE_NAV_ITEMS.length).some((i) =>
    isActivePath(pathname, i.href),
  );
  const highlighted = state.isOpen || hasHiddenActive;

  return (
    <div className="h-full">
      <button
        type="button"
        onClick={state.open}
        aria-haspopup="dialog"
        aria-expanded={state.isOpen}
        aria-label="Open menu"
        className={`flex h-full w-full flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/40 ${highlighted ? "text-white" : "text-zinc-500 hover:text-zinc-200"
          }`}
      >
        <span className="flex h-5 w-5 items-center justify-center">
          <Bars
            className={`h-5 w-5 transition-transform duration-200 ${state.isOpen ? "scale-90" : ""
              }`}
          />
        </span>
        Menu
      </button>

      <Drawer state={state}>
        <Drawer.Backdrop
          variant="blur"
          className="bg-black/60 backdrop-blur-[3px]"
        >
          <Drawer.Content placement="left">
            <Drawer.Dialog
              aria-label="Navigation menu"
              className="h-full w-[85vw] max-w-75 border-r border-white/10 bg-[#141414] p-0 text-zinc-100 shadow-2xl shadow-black/60"
            >
              <Drawer.CloseTrigger className="text-zinc-400 hover:bg-white/10 hover:text-white" />
              <DrawerContent
                user={user}
                pathname={pathname}
                onNavigate={state.close}
              />
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      </Drawer>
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
        <NewApplicationModal />

        {/* nav */}
        <nav aria-label="Dashboard" className="mt-6 flex flex-col gap-1">
          {NAV_ITEMS.map(({ label, href, icon: ItemIcon }) => {
            const active = isActivePath(pathname, href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${active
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
          <UserMenu user={user} />
        </div>
      </aside>

      {/* Mobile bottom bar: 3 ta page + Menu (drawer) button */}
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
                  className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/40 ${active ? "text-white" : "text-zinc-500 hover:text-zinc-200"
                    }`}
                >
                  <ItemIcon className="h-5 w-5" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <MobileMenuDrawer user={user} />
        </div>
      </div>
    </>
  );
}