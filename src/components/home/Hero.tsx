"use client";

import { ArrowUpRight } from "@gravity-ui/icons";
import { Button } from "@heroui/react";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function Hero() {
  return (
    <section className="flex min-h-screen items-center px-6 md:px-16">
      <div className="max-w-5xl mx-auto">
        <p className="mb-4 text-[11px] font-bold uppercase tracking-wide sm:text-sm lg:mb-6">
          <span className="text-[#B9A0F3]">Job Tracker</span>
          <span className="mx-2 text-white/40">·</span>
          <span className="text-[#F7E78F]">
            Stay on top of every application
          </span>
        </p>

        <h1
          suppressHydrationWarning
          className="text-5xl font-bold leading-[0.95] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[88px]"
        >
          {getGreeting()}, Krisno.
        </h1>

        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/60 sm:text-lg md:text-xl lg:mt-8 lg:text-[24px]">
          Here&apos;s where every application stands — what you sent,
          what&apos;s pending, and what needs a follow-up.
        </p>

      <Button className="group mt-8 h-10 rounded-full bg-white pl-5 pr-1.5 text-black shadow-[0_12px_35px_rgba(0,0,0,0.15)] transition-all duration-300 hover:bg-neutral-100 sm:h-11 sm:pl-6 md:h-12 md:pl-7 lg:mt-12 lg:h-14 lg:pl-8">
          <span className="text-sm font-semibold tracking-tight sm:text-base lg:text-lg">
            Applications
          </span>
 
          <span className="ml-3 flex h-7 w-7 items-center justify-center rounded-full bg-black text-white transition-transform duration-300 ease-out group-hover:rotate-45 sm:ml-4 sm:h-8 sm:w-8 md:h-9 md:w-9 lg:h-11 lg:w-11">
            <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 lg:h-5 lg:w-5" />
          </span>
        </Button>
      </div>
    </section>
  );
}
