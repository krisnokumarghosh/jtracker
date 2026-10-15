"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@heroui/react";
import { ArrowRightFromSquare, Magnifier } from "@gravity-ui/icons";
import { authClient } from "@/lib/auth-client";
import { NewApplicationModal } from "./NewApplicationModal";
import type { SidebarUser } from "./DashboardSidebar";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/* ------------------------------------------------------------------ */
/* Search Bar                                                          */
/* ------------------------------------------------------------------ */

function SearchBar() {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut: Cmd+F or Ctrl+F to focus search input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div
      className={`group relative flex w-full max-w-xs sm:max-w-sm md:max-w-md min-w-0 items-center rounded-xl border bg-[#161616] px-2.5 sm:px-3 py-1.5 transition-all duration-200 ${
        isFocused
          ? "border-white/30 bg-[#1c1c1c] shadow-[0_0_0_2px_rgba(255,255,255,0.08)]"
          : "border-white/10 hover:border-white/20"
      }`}
    >
      <Magnifier className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-zinc-400 group-hover:text-zinc-300" />
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder="Search..."
        className="ml-2 sm:ml-2.5 w-full min-w-0 bg-transparent text-xs sm:text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
      />
      {query ? (
        <button
          type="button"
          onClick={() => {
            setQuery("");
            inputRef.current?.focus();
          }}
          className="ml-1 text-xs text-zinc-500 hover:text-zinc-300"
        >
          ✕
        </button>
      ) : (
        <div className="hidden shrink-0 select-none items-center gap-1 rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400 sm:flex">
          <span className="text-xs">Ctrl</span>
          <span>+</span>
          <span>F</span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* User Avatar & Menu                                                  */
/* ------------------------------------------------------------------ */

function UserAvatarMenu({ user }: { user: SidebarUser }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const displayName =
    user.name?.trim() || user.email?.split("@")[0] || "User";

  const close = useCallback(() => setIsOpen(false), []);

  // Click outside listener
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        close();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, close]);

  // Escape key listener
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, close]);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    const { error } = await authClient.signOut();
    if (error) {
      console.error("Sign out error:", error);
      setSigningOut(false);
      return;
    }
    router.push("/login");
    router.refresh();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="User profile menu"
        className="group relative flex items-center justify-center rounded-full p-0.5 transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
      >
        <Avatar size="sm" className="h-8 w-8 sm:h-9 sm:w-9 ring-2 ring-white/10 transition group-hover:ring-white/30">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.image}
              alt={displayName}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <Avatar.Fallback className="bg-zinc-800 text-[11px] sm:text-xs font-semibold text-zinc-100">
              {getInitials(displayName)}
            </Avatar.Fallback>
          )}
        </Avatar>
        {/* Active status indicator dot */}
        <span className="absolute bottom-0 right-0 h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full border-2 border-[#141414] bg-emerald-500" />
      </button>

      {/* Profile Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2.5 w-60 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-white/10 bg-[#1a1a1a] shadow-2xl backdrop-blur-xl">
          <div className="border-b border-white/10 p-3.5">
            <p className="text-xs font-medium text-zinc-400">Signed in as</p>
            <p className="truncate text-sm font-semibold text-zinc-100">
              {displayName}
            </p>
            {user.email && (
              <p className="truncate text-xs text-zinc-400 mt-0.5">
                {user.email}
              </p>
            )}
          </div>

          <div className="p-1.5 space-y-1">
            <Link
              href="/dashboard/home"
              onClick={close}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              Home
            </Link>
            <Link
              href="/dashboard/applications"
              onClick={close}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              Applications
            </Link>
            <Link
              href="/dashboard/interview"
              onClick={close}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              Interview
            </Link>
            <Link
              href="/dashboard/calendar"
              onClick={close}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              Calendar
            </Link>
          </div>

          <div className="border-t border-white/10 p-1.5">
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
            >
              <ArrowRightFromSquare className="h-4 w-4" />
              <span>{signingOut ? "Signing out..." : "Log out"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard Nav Bar Component                                         */
/* ------------------------------------------------------------------ */

export function DashboardNav({ user }: { user: SidebarUser }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 sm:h-16 w-full items-center justify-between border-b border-white/10 bg-[#141414]/90 px-3 sm:px-6 lg:px-8 backdrop-blur-md">
      {/* Left: Search Bar */}
      <div className="flex flex-1 items-center min-w-0 mr-2 sm:mr-4">
        <SearchBar />
      </div>

      {/* Right: Application Button & User Avatar */}
      <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
        {/* Add Application Button */}
        <div className="[&>button]:!mt-0 [&>button]:!h-8 sm:[&>button]:!h-9 [&>button]:!w-8 sm:[&>button]:!w-auto [&>button]:!p-0 sm:[&>button]:!px-3.5 [&>button]:text-xs sm:[&>button]:text-sm [&>button>span]:hidden sm:[&>button>span]:inline shrink-0">
          <NewApplicationModal />
        </div>

        {/* User Avatar */}
        <UserAvatarMenu user={user} />
      </div>
    </header>
  );
}
