"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

// Scroll korle step gulo ek-er upor ek jome: notun card niche theke uthe ager ta dheke dey,
// ar ager ta niche theke upore mile jay, lekha gulo line dhore niche pore jay.
// Upore "How it works" ar step number (01, 02...) atke thake.
// Dhoron ta mariajoaoabrantes.work-er "How I work" section-er moto; code nijer lekha.

const STEPS = [
  {
    title: "Sign in with Google",
    text: "Your account is created the first time you sign in.",
  },
  {
    title: "Connect Claude and Google Sheets",
    text: "Send jobs to Claude with a link, or keep every application in a Google Sheet.",
  },
  {
    title: "Add a job",
    text: "Fill in the form, or send the link to Claude.",
  },
  {
    title: "Follow up on time",
    text: "Add interview dates and see what is waiting for a reply.",
  },
];

// Card-er uchchota. Ek card theke porer card porjonto etotai scroll.
const CARD = "50vh";
// Label + number-er uchchota (28 + 80 + 28) ar tar niche faka
const HEADER = 136;
const GAP = 16;

// Navbar (top-6, ~64px) er niche thakte hobe, tai max()
const HEADER_TOP = `max(104px, calc(32vh - ${25 + HEADER + GAP}px))`;
const CARD_TOP = `max(${104 + HEADER + GAP}px, calc(32vh - 25px))`;

// Card dheke jawa shuru hoy jokhon porer card ta card-er 70% dure
const FADE_START = 0.7;
// Prottek line-er niche pora koto ongsho jure, ar shobcheye upor line koto deri te shuru
const LINE_SPAN = 0.3;
const LINE_DELAY = 0.7;
const LINE_DROP = 20; // px

const clamp = (value: number) => Math.min(1, Math.max(0, value));

// Shobdo gulo alada span-e, jate line dhore sorano jay
function Words({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span data-word className="inline-block">
        {word}
      </span>
    </Fragment>
  ));
}

// Number-er dan pasher ongko: notun ta niche theke ashe, purono ta upore jay.
// Upore scroll korle ulta.
const digit = {
  enter: (direction: number) => ({ y: 16 * direction, opacity: 0 }),
  center: { y: 0, opacity: 1 },
  exit: (direction: number) => ({ y: -16 * direction, opacity: 0 }),
};

export default function HowItWorks() {
  const listRef = useRef<HTMLOListElement>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const cards = Array.from(list.children) as HTMLElement[];
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Prottek card-er line gulo: eki offsetTop-er shobdo gulo ek line.
    // transform offsetTop bodlay na, tai animation cholar shomoy-o thik thake.
    let lines: HTMLElement[][][] = [];
    function measure() {
      lines = cards.map((card) => {
        const rows = new Map<number, HTMLElement[]>();
        card.querySelectorAll<HTMLElement>("[data-word]").forEach((word) => {
          const row = rows.get(word.offsetTop) ?? [];
          row.push(word);
          rows.set(word.offsetTop, row);
        });
        return [...rows.entries()].sort(([a], [b]) => a - b).map(([, row]) => row);
      });
    }

    // progress 0: card puro dekha jay, 1: puro mile geche
    function fade(index: number, progress: number) {
      const card = cards[index];
      const rows = lines[index] ?? [];

      if (progress <= 0) {
        card.style.removeProperty("mask-image");
        card.style.removeProperty("-webkit-mask-image");
        rows.flat().forEach((word) => {
          word.style.transform = "";
          word.style.opacity = "";
        });
        return;
      }

      // Niche theke upore mile jay, 30% narom kinara
      const from = progress * 100;
      const mask = `linear-gradient(to top, transparent ${from.toFixed(1)}%, black ${Math.min(100, from + 30).toFixed(1)}%)`;
      card.style.setProperty("mask-image", mask);
      card.style.setProperty("-webkit-mask-image", mask);

      // Shobcheye nicher line age pore, upor-er ta shobar sheshe
      const last = rows.length - 1;
      rows.forEach((row, r) => {
        const delay = last > 0 ? ((last - r) / last) * LINE_DELAY : 0;
        const t = clamp((progress - delay) / LINE_SPAN);
        row.forEach((word) => {
          word.style.transform = `translateY(${(LINE_DROP * t).toFixed(1)}px)`;
          word.style.opacity = (1 - t).toFixed(3);
        });
      });
    }

    function update() {
      frame = 0;
      const stickAt = parseFloat(getComputedStyle(cards[0]).top) || 0;
      const tops = cards.map((card) => card.getBoundingClientRect().top - stickAt);
      let current = 0;

      cards.forEach((card, i) => {
        const height = card.offsetHeight;
        let progress: number;

        if (i < cards.length - 1) {
          const next = tops[i + 1];
          const start = FADE_START * height;
          progress = next < start ? clamp((start - next) / start) : 0;
          if (next < height / 2) current = i + 1;

          // Atke gele ektu choto hoy, pichone sore jawar moto
          const stuck = tops[i] <= 0 ? clamp(-tops[i] / height) : 0;
          const behind = cards.length - 1 - i;
          card.style.transform = animate && stuck > 0 ? `scale(${(1 - 0.015 * stuck * behind).toFixed(4)})` : "";
        } else {
          // Shesh card ta mile jay na: er niche "Start tracking" button, sheta niche theke
          // mile gele card majh-screen-e thakte-i button ta harabe. Page-er shathe upore chole jay.
          progress = 0;
        }

        if (animate) fade(i, progress);
      });

      if (current !== activeRef.current) {
        setDirection(current > activeRef.current ? 1 : -1);
        activeRef.current = current;
        setActive(current);
      }
    }

    let frame = 0;
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    // Font load ba screen bodlale line bhenge onno rokom hoy, tai abar mapi
    const observer = new ResizeObserver(() => {
      measure();
      schedule();
    });
    cards.forEach((card) => card.querySelectorAll("h3, p").forEach((el) => observer.observe(el)));

    measure();
    update();
    window.addEventListener("scroll", schedule, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  return (
    // id: hero-r "How it works" button eikhane niye ashe
    <section id="how-it-works" className="mx-auto w-full max-w-294 px-6 pt-20 pb-8 text-white lg:pt-28">
      {/* Label ar number: card gulo jotokkhon jome, totokkhon atke thake.
          Uchchota (card - 1) ta card-er shoman, niche negative margin diye card gulo upore tule ani. */}
      <div
        className="pointer-events-none relative z-10"
        style={{
          height: `calc(${STEPS.length - 1} * ${CARD} + ${HEADER}px)`,
          marginBottom: `calc(${1 - STEPS.length} * ${CARD} + ${GAP}px)`,
        }}
      >
        <div className="sticky" style={{ top: HEADER_TOP }}>
          <h2 className="text-xs leading-7 font-semibold tracking-[0.14em] text-[#8a8a8a] uppercase">
            How it works
          </h2>
          <p
            aria-hidden="true"
            className="mt-20 flex h-7 items-baseline overflow-hidden text-2xl font-bold tracking-[0.14em] text-[#8EC5F7] tabular-nums"
          >
            <span>0</span>
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.span
                key={active}
                custom={direction}
                variants={digit}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: reduceMotion ? 0 : 0.15, ease: "easeInOut" }}
                className="inline-block"
              >
                {active + 1}
              </motion.span>
            </AnimatePresence>
          </p>
        </div>
      </div>

      <ol ref={listRef}>
        {STEPS.map(({ title, text }, i) => (
          <li
            key={title}
            className="sticky flex min-h-[50vh] origin-top flex-col bg-[#141414] will-change-transform"
            style={{ top: CARD_TOP, zIndex: i + 1 }}
          >
            <h3 className="mb-7 max-w-[22ch] text-[clamp(40px,calc(2.21vw+31.71px),60px)] leading-[1.1] font-normal tracking-[-0.05em] text-[#DEDEDE]">
              <Words text={title} />
            </h3>
            <p className="max-w-[36ch] text-[clamp(28px,calc(1.326vw+23.03px),40px)] leading-[1.25] text-[#8a8a8a]">
              <Words text={text} />
            </p>

            {/* Shesh step-er niche-i shuru korar button */}
            {i === STEPS.length - 1 && (
              // Login kora na thakle proxy.ts nijei /login-e pathay
              <Link
                href="/dashboard/home"
                className="mt-10 inline-flex h-12 w-fit items-center rounded-full bg-white px-7 text-base font-semibold tracking-tight text-black transition-colors hover:bg-neutral-200 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] focus-visible:outline-none lg:mt-12 lg:h-14 lg:px-8 lg:text-lg"
              >
                Start tracking
              </Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
