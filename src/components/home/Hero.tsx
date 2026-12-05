import Link from "next/link";
import { ArrowRight } from "@gravity-ui/icons";
import HeroRobot from "./HeroRobot";
import RotatingText from "./RotatingText";

// Home page-er prothom screen: majhkhane robot, ek-ta boro kotha, ek line-e ki kore,
// ar ekta button. Kothar shesh shobdo ta ghure ghure bodlay (applications, interviews,
// follow-ups, offers) #1C1C1C box-er vitore, React Bits-er Rotating Text-er moto (RotatingText.tsx).
// Shob screen-e puro screen jure (svh: phone-er browser bar shoho-o dhore), lekha majhe.
// Shubheccha (Good morning ityadi) ekhon dashboard home-er title-e: components/dashboard/Greeting.tsx

const WORDS = ["applications", "interviews", "follow-ups", "offers"];

export default function Hero() {
  return (
    // pt: upore navbar (top-6, ~56px) er jayga
    <section className="mx-auto flex min-h-svh w-full max-w-294 flex-col items-center justify-center px-6 pt-28 pb-12 text-center text-white lg:pt-32 lg:pb-16">
      {/* Phone-e robot dekhano hoy na */}

      {/* Phone-e screen-er chowra dhore boro (375px-e ~51px, boro phone-e 58-64px), jate screen
          bhore thake, kintu "applications"-er box 320px phone-eo dhore. sm theke dhire dhire
          96px porjonto (640px-e ~63px, tai lafay na). */}
      <h1 className="hero-rise text-[min(13.5vw,4rem)] leading-[0.95] font-normal tracking-tighter text-[#DEDEDE] sm:text-[clamp(2.75rem,calc(4.1vw+2.3rem),6rem)]">
        {/* Screen reader ek-sathe puro kotha ta pore, ghurte thaka shobdo gulo na */}
        <span className="sr-only">Never lose track of your applications, interviews, follow-ups or offers.</span>
        <span aria-hidden="true" className="block text-balance">
          Never lose track of your
        </span>
        {/* Majhe box, shobdo bodlale box ta notun chowra-y spring kore.
            mt: "your"-er y-er lej box-er gaye na lage.
            Line 1.1: akkhor-er ghor, tar niche RotatingText-er pb p, y-er lej dhore.
            Upore padding nei, niche ache: tate choto hater akkhor gulo box-er thik majhe dekhay. */}
        <span aria-hidden="true" className="mt-[0.22em] flex justify-center leading-[1.1]">
          <RotatingText texts={WORDS} className="rounded-[0.16em] bg-[#1C1C1C] px-[0.28em] pb-[0.16em]" />
        </span>
      </h1>

      <p className="hero-rise mt-8 max-w-xl text-lg leading-relaxed text-pretty text-[#8a8a8a] [animation-delay:120ms] sm:text-xl">
        Send Claude a job link and it saves the role for you. See where every application stands and who to
        follow up with next.
      </p>

      {/* Login kora na thakle proxy.ts nijei /login-e pathay */}
      <Link
        href="/dashboard/home"
        className="group hero-rise mt-10 inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-7 text-base font-semibold tracking-tight text-black transition-colors [animation-delay:220ms] hover:bg-neutral-200 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] focus-visible:outline-none lg:h-14 lg:px-8 lg:text-lg"
      >
        Start tracking
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
        />
      </Link>
    </section>
  );
}
