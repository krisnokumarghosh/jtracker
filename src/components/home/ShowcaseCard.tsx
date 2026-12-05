"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "@gravity-ui/icons";
import TiltCard from "./TiltCard";

// Home page-er card: Dashboard ar Works with Claude, duita section-ei eta.

// Card-er nich theke dhusor ekta tab ber hoye ashe, tate dashboard-er link.
// Card screen-er majhe ashle tab ta nemey ashe, chole gele abar card-er pechone luky.
const CLAUDELINK = "#D97757";
function CardTab({
  href,
  label,
  accent,
  open,
}: {
  href: string;
  label: string;
  accent: string;
  open: boolean;
}) {
  const blobRef = useRef<HTMLSpanElement>(null);

  // Mouse je jayga diye dhoke, rong ta sheikhan theke chhoray; ber hole sheikhane gutiye jay.
  // Gol ta eto boro rakhi jate oi bindu theke tab-er shob kona dhake.
  function spread(event: PointerEvent<HTMLAnchorElement>, grow: boolean) {
    const blob = blobRef.current;
    if (!blob || event.pointerType === "touch") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const size = 2 * Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    blob.style.left = `${x}px`;
    blob.style.top = `${y}px`;
    blob.style.width = blob.style.height = `${size}px`;
    blob.style.scale = grow ? "1" : "0";
  }

  return (
    <Link
      href={href}
      onPointerEnter={(event) => spread(event, true)}
      onPointerLeave={(event) => spread(event, false)}
      // 200px lomba, 210px upore tole rakhle puro ta card-er pechone. Khulle 90px dekha jay.
      className={`group/tab absolute inset-x-0 top-full z-0 flex h-50 items-end justify-between overflow-hidden rounded-[20px] bg-[#A6A6A6] px-7 pb-8 text-base leading-none font-semibold tracking-[0.01em] text-[#141414] transition-[translate] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:-translate-y-[110px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60 motion-reduce:-translate-y-[110px] motion-reduce:transition-none sm:px-10 sm:pb-10 sm:text-lg ${
        open ? "-translate-y-27.5" : "-translate-y-52.5"
      }`}
    >
      <span
        ref={blobRef}
        aria-hidden="true"
        style={{ backgroundColor: accent }}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full transition-[scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
      />
      <span className="relative transition-[translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/tab:translate-x-1.5">
        {label}
      </span>
      <ArrowRight
        aria-hidden="true"
        className="relative size-4 shrink-0 transition-[translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/tab:translate-x-1.5 group-hover/tab:delay-100"
      />
    </Link>
  );
}

// Duita card-i #1C1C1C. Mouse rakhle khub-i halka bodlay (#1F1F1F), dhire dhire:
// chokhe pore na, bhalo kore dekhle bojha jay. Upore choto dhusor lekha, rongin title,
// tar niche ek-dui line, ar shob shesh-e ashol jinish ta.
export default function ShowcaseCard({
  eyebrow,
  title,
  count,
  accent,
  note,
  noteActive = false,
  aside,
  beside,
  cta,
  onClear,
  hover = true,
  children,
}: {
  eyebrow: string;
  title: string;
  /** Title-er pashe dhusor shongkha (ghurte thaka shongkha-o hote pare) */
  count?: ReactNode;
  /** Title ar tab-er hover rong */
  accent: string;
  note: string;
  /** Kichu select kora thakle note ta ujjol */
  noteActive?: boolean;
  /** Choto lekhar dan pashe */
  aside?: ReactNode;
  /** Chowra card-e boro screen-e lekhar dan pashe boshe (children tokhon nich-e puro chowra) */
  beside?: ReactNode;
  cta: { href: string; label: string };
  /** Card-er faka jaygay click ba Esc chaple selection muche dey */
  onClear?: () => void;
  /** Mouse rakhle kat howa ar halka rong bodlano. false: card sthir (Claude section) */
  hover?: boolean;
  children: ReactNode;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // Card screen-er majher ongshe (upore-niche 20% bad diye) thakle tab khola
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const observer = new IntersectionObserver(([entry]) => setOpen(entry.isIntersecting), {
      rootMargin: "-20% 0px -20% 0px",
    });
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  // Esc chaple selection chole jay
  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") onClear?.();
  }

  // Upore choto dhusor lekha, rongin title, tar niche ek-dui line
  const header = (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-4">
        <p className="truncate text-xs leading-4.5 font-semibold tracking-[0.14em] text-[#8a8a8a] uppercase">
          {eyebrow}
        </p>
        {aside}
      </div>
      <h3 style={{ color: accent }} className="mt-6 text-2xl leading-[1.1] font-medium tracking-[-0.03em]">
        {title}
        {count !== undefined && <span className="ml-2 font-normal text-zinc-500 tabular-nums">{count}</span>}
      </h3>
      {/* Line-er jayga dhora (shoru card-e 3, chowra-y 2), jate lekha bodlale nicher kichu na nore */}
      <p
        aria-live="polite"
        className={`mt-8 min-h-[3lh] text-base leading-normal transition-colors duration-200 sm:mt-10 sm:text-lg lg:min-h-[2lh] ${
          noteActive ? "text-white" : "text-[#C2C2C2]"
        }`}
      >
        {note}
      </p>
    </div>
  );

  // Card-er faka jaygay click korle selection chole jay, ashol dashboard-er moto
  const body = (
    <div onClick={onClear} onKeyDown={onClear && onKeyDown} className="flex h-full flex-col p-7 sm:p-10">
      {beside ? (
        // Chowra card: boro screen-e lekha bame, beside dane; phone-e lekhar niche
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          {header}
          <div className="min-w-0">{beside}</div>
        </div>
      ) : (
        header
      )}
      {children}
    </div>
  );

  const surface = "relative z-10 rounded-[20px] border border-white/10 bg-[#1C1C1C] select-none";

  return (
    // grid: card ta puro uchchota ney, tai pasher card-er shoman lomba hoy
    <div ref={wrapperRef} className="relative isolate grid">
      {hover ? (
        <TiltCard
          className={`${surface} transition-colors duration-500 ease-out hover:border-white/13 hover:bg-[#1F1F1F]`}
        >
          {body}
        </TiltCard>
      ) : (
        <div className={surface}>{body}</div>
      )}
      <CardTab href={cta.href} label={cta.label} accent={accent} open={open} />
    </div>
  );
}

