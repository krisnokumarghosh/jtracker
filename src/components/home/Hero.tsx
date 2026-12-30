import Link from "next/link";
import Plasma from "./Plasma";

// Landing hero on the React Bits Plasma background (Plasma.tsx), bottom-left on phones, one large
// centred statement from 620px up.
// Typography and pill buttons are the project's own.

// Project primary CTA: white pill, semibold label, 12 -> 14 height on large screens.
const primaryButton =
  "group inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-white px-7 " +
  "text-base font-semibold tracking-tight text-black transition-colors hover:bg-neutral-200 " +
  "active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 " +
  "focus-visible:ring-offset-[#141414] focus-visible:outline-none min-[620px]:w-auto lg:h-14 lg:px-8 lg:text-lg";

// Project secondary chip: dark pill, zinc label, matching size.
const secondaryButton =
  "inline-flex h-12 w-full items-center justify-center rounded-full bg-[#1f1f1f] px-7 " +
  "text-base font-semibold tracking-tight text-zinc-200 transition-colors hover:bg-[#2a2a2a] " +
  "hover:text-white active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-white/60 " +
  "focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] focus-visible:outline-none " +
  "min-[620px]:w-auto lg:h-14 lg:px-8 lg:text-lg";

export default function Hero() {
  return (
    <section className="relative w-full overflow-hidden text-white">
      <div aria-hidden="true" className="absolute inset-0">
        {/* Dimmed so the headline and nav stay readable where the plasma passes behind them. */}
        <Plasma opacity={0.65} />
        {/* Melts the plasma into the page colour so there is no hard edge below. */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-b from-transparent to-[#141414]" />
      </div>

      {/* Full-bleed hero: the copy sits near the screen edge, and the section fills
          the viewport instead of leaving side margins on large screens. */}
      <div className="relative flex min-h-svh w-full flex-col justify-end px-6 pt-28 pb-[max(30px,env(safe-area-inset-bottom))] min-[620px]:items-center min-[620px]:justify-center min-[620px]:px-7 min-[620px]:pb-16 min-[620px]:text-center">
        <div className="w-full max-w-xl min-[620px]:flex min-[620px]:max-w-6xl min-[620px]:flex-col min-[620px]:items-center">
          <h1 className="hero-rise max-w-[16em] text-[clamp(2.0625rem,9.7vw,2.375rem)] leading-[1.05] font-normal tracking-tighter text-balance text-[#DEDEDE] min-[620px]:max-w-[11em] min-[620px]:text-[clamp(4.5rem,8.4vw,8rem)] min-[620px]:leading-[0.98] min-[620px]:text-white">
            Never lose track of your applications.
          </h1>

          <p className="hero-rise mt-4 max-w-120 text-base leading-relaxed text-pretty text-white/70 [animation-delay:120ms] min-[620px]:mt-7 min-[620px]:max-w-xl min-[620px]:text-xl min-[620px]:text-white/75">
            Send Claude a job link and it saves the role for you. See where every application stands
            and what to do next.
          </p>

          <div className="hero-rise mt-8 flex w-full flex-col gap-3 [animation-delay:220ms] min-[620px]:mt-9 min-[620px]:w-auto min-[620px]:flex-row min-[620px]:justify-center">
            {/* Not signed in yet? proxy.ts sends /dashboard/home to /login. */}
            <Link href="/dashboard/home" className={primaryButton}>
              Start tracking
            </Link>
            <Link href="/#how-it-works" className={secondaryButton}>
              How it works
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
