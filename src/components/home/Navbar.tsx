"use client";

import { Button } from "@heroui/react";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-6 py-6 md:px-14">
      <span className="text-base font-semibold text-white">Trackly</span>

      <div className="flex items-center gap-3">
        <Button className="bg-white px-6 font-medium text-black rounded-full">
          Dashboard
        </Button>

        {/* Theme toggle — no logic wired yet, just the button */}
        <Button
          isIconOnly
          aria-label="Toggle theme"
          className="border-white/20 text-white rounded-full"
        >
          <svg
            viewBox="0 0 24 24"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4.25 w-4.25 stroke-current fill-none"
          >
            <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
          </svg>
        </Button>
      </div>
    </nav>
  );
}
