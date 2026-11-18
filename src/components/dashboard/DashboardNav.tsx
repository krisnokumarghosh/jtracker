"use client";

import { useEffect, useRef, useState, } from "react";

import { Magnifier } from "@gravity-ui/icons";
import { NewApplicationModal } from "./NewApplicationModal";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */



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
      className={`group relative flex w-full max-w-xs sm:max-w-sm md:max-w-md min-w-0 items-center rounded-xl border bg-[#161616] px-2.5 sm:px-3 py-1.5 transition-all duration-200 ${isFocused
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


/* ------------------------------------------------------------------ */
/* Dashboard Nav Bar Component                                         */
/* ------------------------------------------------------------------ */

export function DashboardNav() {
  return (
    <header className="sticky top-0 z-30 flex h-14 sm:h-16 w-full items-center justify-between border-b border-white/10 bg-[#141414]/90 px-3 sm:px-6 lg:px-8 backdrop-blur-md">
      {/* Left: Search Bar */}
      <div className="flex flex-1 items-center min-w-0 mr-2 sm:mr-4">
        <SearchBar />
      </div>

      {/* Right: Application Button & User Avatar */}
      <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
        {/* Add Application Button */}
        <div className="[&>button]:mt-0! [&>button]:h-8! sm:[&>button]:h-9! [&>button]:w-8! sm:[&>button]:w-auto! [&>button]:p-0! sm:[&>button]:px-3.5! [&>button]:text-xs sm:[&>button]:text-sm [&>button>span]:hidden sm:[&>button>span]:inline shrink-0">
          <NewApplicationModal />
        </div>

        {/* User Avatar */}

      </div>
    </header>
  );
}
