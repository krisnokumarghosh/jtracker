"use client";

import RoboHead from "@/lib/robo";
import { Button } from "@heroui/react";
import Link from "next/link";

export default function Navbar() {
  return (
    <div className="fixed inset-x-0 top-6 z-50 flex justify-center px-4 sm:px-6">
      <nav className="group flex w-full max-w-sm items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 shadow-lg shadow-black/20 backdrop-blur-xl transition-[max-width] duration-500 ease-out hover:max-w-120 sm:gap-3 lg:px-6 lg:py-3">
      <span className="md:hidden">
      <RoboHead  size={22} />
      </span>
        <Link
          href={"/"}
          className="shrink-0 text-sm font-semibold text-white lg:text-base"
        >
          JTracker
        </Link>

        {/* This spacer pushes the button to the right by default; on hover, transform slides it toward the middle */}
        <div className="flex flex-1 justify-end">
          <div className="flex flex-1 justify-end">
            <Link href={"/dashboard/home"}>
              <Button className="rounded-full bg-white px-4 text-sm font-medium text-black transition-transform duration-500 ease-out md:group-hover:-translate-x-32.5 lg:px-6 lg:text-base lg:group-hover:-translate-x-26.25">
                Dashboard
              </Button>
            </Link>
          </div>
        </div>

        {/* Theme toggle — always visible on small screens; on md+ it hides until the capsule expands on hover */}
        <div className="shrink-0">
          <div className="max-w-10 opacity-100 overflow-hidden transition-all duration-300 ease-out md:max-w-0 md:opacity-0 md:group-hover:max-w-10 md:group-hover:opacity-100">
            <Button
              isIconOnly
              aria-label="Toggle theme"
              className="rounded-full border-white/20 bg-transparent text-white"
            >
              <svg
                viewBox="0 0 24 24"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 stroke-current fill-none lg:h-4.25 lg:w-4.25"
              >
                <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
              </svg>
            </Button>
          </div>
        </div>
      </nav>
    </div>
  );
}
