"use client";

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
        <p className="mb-4 text-xs font-bold uppercase tracking-wide sm:text-sm lg:mb-6">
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

        <Button className="mt-8 rounded-full bg-white px-6 py-4 text-sm font-semibold text-black sm:px-7 sm:py-5 sm:text-base md:px-8 md:py-6 lg:mt-12 lg:px-9 lg:py-7 lg:text-lg">
          View dashboard
        </Button>
      </div>
    </section>
  );
}