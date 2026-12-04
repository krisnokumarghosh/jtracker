"use client"
import { ArrowUpRight } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import Link from "next/link";
import HeroRobot from "./HeroRobot";

const GREETINGS = {
  morning: [
    "Good morning",
    "Morning",
    "Rise and shine",
    "Fresh start today",
  ],
  afternoon: [
    "Good afternoon",
    "Afternoon",
    "Hope your day is going well",
    "Welcome back",
  ],
  evening: [
    "Good evening",
    "Evening",
    "Winding down",
    "Good to see you",
  ],
  night: [
    "Burning the midnight oil",
    "Working late",
    "Night owl mode",
    "Still up",
  ],
};

// Ei function ta niche inline script hishebe-o browser-e jay, tai er vitor theke
// baire-r kono variable ba function use kora jabe na.
function getGreeting(greetings: typeof GREETINGS) {
  const now = new Date();
  const hour = now.getHours();

  // Kon shomoy, sheta ager bujhe nei
  let period: "morning" | "afternoon" | "evening" | "night";
  if (hour < 5) period = "night";
  else if (hour < 12) period = "morning";
  else if (hour < 17) period = "afternoon";
  else if (hour < 22) period = "evening";
  else period = "night";

  const list = greetings[period];

  // Aj-er tarikh + shomoy, jeta diye random fix hobe (ekii text dile shobshomoy ekii number)
  const seed = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}-${period}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 1000003;
  }

  return `${list[hash % list.length]}.`;
}

// Page ta build-er shomoy banano, tai HTML-e thake server-er shomoy-er greeting. Ei script
// prothom paint-er agei user-er shomoy onujayi bodle dey. Na hole React load-er por mismatch
// peye puro hero abar banay, ar lekha ta chokher shamne bodlay.
const GREETING_SCRIPT = `document.currentScript.previousElementSibling.textContent=(${getGreeting.toString()})(${JSON.stringify(GREETINGS)})`;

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
          <HeroRobot />
        </p>

        <h1
          suppressHydrationWarning
          className="text-5xl font-bold leading-[0.95] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[88px]"
        >
          {getGreeting(GREETINGS)}
        </h1>
        {/* h1-er thik porei thakte hobe */}
        <script
          suppressHydrationWarning
          type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
          dangerouslySetInnerHTML={{ __html: GREETING_SCRIPT }}
        />

        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/60 sm:text-sm md:text-lg lg:mt-8 lg:text-[20px]">
          Here&apos;s where every application stands — what you sent,
          what&apos;s pending, and what needs a follow-up.
        </p>

        <Link href="/dashboard/applications">
          <Button className="group mt-8 h-10 rounded-full bg-white pl-5 pr-1.5 text-black shadow-[0_12px_35px_rgba(0,0,0,0.15)] transition-all duration-300 hover:bg-neutral-100 sm:h-11 sm:pl-6 md:h-12 md:pl-7 lg:mt-12 lg:h-14 lg:pl-8">
            <span className="text-sm font-semibold tracking-tight sm:text-base lg:text-lg">
              Applications
            </span>

            <span className="ml-3 flex h-7 w-7 items-center justify-center rounded-full bg-black text-white transition-transform duration-300 ease-out group-hover:rotate-45 sm:ml-4 sm:h-8 sm:w-8 md:h-9 md:w-9 lg:h-11 lg:w-11">
              <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 lg:h-5 lg:w-5" />
            </span>
          </Button>
        </Link>

      </div>
    </section>
  );
}
