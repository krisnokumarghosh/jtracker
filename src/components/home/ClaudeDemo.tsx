"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BsClaude } from "react-icons/bs";
import { ArrowUp, CircleCheckFill } from "@gravity-ui/icons";
import Reveal from "./Reveal";
import Card from "./ShowcaseCard";

// Hero-r nicher section: Claude-ke link pathale job ta JTracker-e save hoy.
// Ekta chowra card: boro screen-e bame lekha, dane Claude-er box ar tin dhap; card-er
// nich-e JTracker-er Applications list, jekhane notun row ta ashe.
// Ekta-i lomba muhurto (~9s). Section screen-e ashlei shuru theke chole; puro baire gele
// abar gora theke, tai onno je kono section theke firle abar dekha jay.
//   1. Claude-er box-e "Save this job " lekha hoy, tarpor link ta paste hoy, pathano hoy
//   2. Box-er nicher tin dhap ek ek kore: page pora → ghor bhora → Google Sheet
//   3. Nicher list-e khali row ashe, tarpor company, role, location, salary
//      ek ek kore lekha hoy, shesh-e status
//   4. Save hoy, count 2 → 3, shesh dhap Google Sheet
// Shob banano: kono ashol company na, link-o .example domain.

const TYPED = "Save this job ";
const LINK = "northwind.example/jobs/128";

type Row = {
  company: string;
  position: string;
  location: string;
  salary: string;
  status: keyof typeof STATUS;
};

// Ei demo-r nijer status rong. Dashboard-er getStatusColors theke alada.
const STATUS = {
  applied: { label: "Applied", pill: "bg-white/6 text-zinc-300", dot: "bg-zinc-400" },
  interview: { label: "Interview", pill: "bg-[#ABDCFB]/10 text-[#ABDCFB]", dot: "bg-[#ABDCFB]" },
  "second-phase": { label: "Second phase", pill: "bg-[#97F4B2]/10 text-[#97F4B2]", dot: "bg-[#97F4B2]" },
};

const NEW_ROW: Row = {
  company: "Northwind Studio",
  position: "Frontend Developer",
  location: "Berlin",
  salary: "€55k – 70k",
  status: "applied",
};

// Age thekei list-e thaka duita
const OLD_ROWS: Row[] = [
  { company: "Harbor Labs", position: "Product Engineer", location: "Remote", salary: "€60k – 75k", status: "interview" },
  { company: "Cedar Analytics", position: "React Developer", location: "London", salary: "£50k – 62k", status: "second-phase" },
];

// Card-er title ar tab: Claude-er rong
const CLAUDE = "#D97757";


/* ---------------- Shomoy (ms) ---------------- */

// Message-er ek ek okkhor, ar row-er ghor-er ek ek okkhor
const TYPE_MS = 45;
const FIELD_MS = 26;
// Ek ghor shesh hoye porer ghor shuru howar age
const FIELD_GAP = 160;

// Row-er char ta ghor kokhon shuru hoy (row lekha shuru howar theke), ar status kokhon ashe
const FIELDS = [NEW_ROW.company, NEW_ROW.position, NEW_ROW.location, NEW_ROW.salary];
const FIELD_STARTS: number[] = [];
let fieldClock = 0;
for (const field of FIELDS) {
  FIELD_STARTS.push(fieldClock);
  fieldClock += field.length * FIELD_MS + FIELD_GAP;
}
const STATUS_AT = fieldClock;

// Section screen-e ashar theke
const T_TYPE = 700; // lekha shuru
const T_PASTE = T_TYPE + TYPED.length * TYPE_MS + 250; // link ta ek-bare paste
const T_SEND = T_PASTE + 700; // pathano, Claude page pore
const T_ROW = T_SEND + 1500; // khali row ashe
const T_FIELDS = T_ROW + 500; // row-er ghor lekha shuru
const T_SAVED = T_FIELDS + STATUS_AT + 500; // JTracker-e save, sheet-e jog shuru
const T_SYNCED = T_SAVED + 1700; // sheet-e-o jog hoye geche, shob shesh
const T_END = T_SYNCED + 50;

// Claude-er tin dhap: kaj cholar shomoy "-ing" lekha, na hole shadharon
const STEPS = [
  { idle: "Read the job page", active: "Reading the job page", from: T_SEND, to: T_ROW },
  { idle: "Fill in the details", active: "Filling in the details", from: T_ROW, to: T_SAVED },
  { idle: "Add it to your Google Sheet", active: "Adding it to your Google Sheet", from: T_SAVED, to: T_SYNCED },
];

// List-er column: phone-e shudhu company ar status, md theke location ar salary-o
const COLUMNS =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 md:grid-cols-[minmax(0,1fr)_7rem_7rem_8rem]";

/* ---------------- Choto tukro ---------------- */

function Status({ status }: { status: Row["status"] }) {
  const { label, pill, dot } = STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${pill}`}>
      <span className={`size-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

// Lekha ashar age-r khali dag
function Bar({ className }: { className: string }) {
  return <span className={`block animate-pulse rounded-full bg-white/8 ${className}`} />;
}

// Kaj cholche
function Spinner() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-4 shrink-0 animate-spin text-zinc-400">
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.25" />
      <path d="M8 1a7 7 0 0 1 7 7" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}

// Kaj shesh: tik chinho ta choto theke halka laf diye boro hoy
function Check({ reduce }: { reduce: boolean }) {
  return (
    <motion.span
      initial={reduce ? false : { opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className="flex shrink-0"
    >
      <CircleCheckFill className="size-4 text-white" />
    </motion.span>
  );
}

// Ek dhap: shuru na hole faka gol ar dhusor lekha, cholle spinner ar lekhar upor diye alo,
// hoye gele tik ar sada lekha. Dashboard-er list-er moto upore patla line.
function Step({ label, state, reduce }: { label: string; state: "idle" | "active" | "done"; reduce: boolean }) {
  return (
    <li className="flex items-center gap-3.5 border-t border-white/8 py-4 text-sm leading-6 sm:text-base">
      <span className="flex size-4 shrink-0 items-center justify-center">
        {state === "done" ? (
          <Check reduce={reduce} />
        ) : state === "active" ? (
          <Spinner />
        ) : (
          <span className="size-3.5 rounded-full border-[1.25px] border-white/15" />
        )}
      </span>
      {state === "active" ? (
        <motion.span
          animate={{ backgroundPosition: ["100% 0%", "-100% 0%"] }}
          transition={{ duration: 1.3, repeat: Infinity, ease: "linear" }}
          className="min-w-0 truncate bg-[linear-gradient(90deg,#6b6b6b_35%,#ededed_50%,#6b6b6b_65%)] bg-size-[200%_100%] bg-clip-text text-transparent"
        >
          {label}
        </motion.span>
      ) : (
        <span
          className={`min-w-0 truncate transition-colors duration-300 ${
            state === "done" ? "text-zinc-200" : "text-zinc-500"
          }`}
        >
          {label}
        </span>
      )}
    </li>
  );
}

/* ---------------- Row ---------------- */

// elapsed thakle eta notun row: row lekha shuru howar por koto ms geche. Kono ghor
// ekhono shuru na hole khali dag, shuru hole okkhor dhore lekha hoy.
function Cells({ row, elapsed, reduce }: { row: Row; elapsed?: number; reduce: boolean }) {
  const fresh = elapsed !== undefined;
  const part = (i: number, value: string) => {
    if (!fresh) return value;
    const t = elapsed - FIELD_STARTS[i];
    return t < 0 ? null : value.slice(0, Math.floor(t / FIELD_MS) + 1);
  };

  const company = part(0, row.company);
  const position = part(1, row.position);
  const location = part(2, row.location);
  const salary = part(3, row.salary);
  const statusShown = !fresh || elapsed >= STATUS_AT;

  return (
    <div
      className={`${COLUMNS} h-16 rounded-xl px-3 transition-colors duration-500 ease-out hover:bg-white/2.5 sm:px-4`}
    >
      {/* Company, tar niche role */}
      <div className="min-w-0">
        <span className="flex h-5 min-w-0 items-center">
          {company === null ? (
            <Bar className="h-2.5 w-28" />
          ) : (
            <span className={`min-w-0 truncate text-sm font-medium ${fresh ? "text-white" : "text-zinc-200"}`}>
              {company}
            </span>
          )}
        </span>
        <span className="mt-0.5 flex h-4.5 min-w-0 items-center">
          {position === null ? (
            <Bar className="h-2 w-24" />
          ) : (
            <span className="min-w-0 truncate text-[13px] text-zinc-500">{position}</span>
          )}
        </span>
      </div>

      <span className="hidden h-5 min-w-0 items-center md:flex">
        {location === null ? (
          <Bar className="h-2.5 w-14" />
        ) : (
          <span className="min-w-0 truncate text-sm text-zinc-400">{location}</span>
        )}
      </span>
      <span className="hidden h-5 min-w-0 items-center md:flex">
        {salary === null ? (
          <Bar className="h-2.5 w-20" />
        ) : (
          <span className="min-w-0 truncate text-sm text-zinc-400 tabular-nums">{salary}</span>
        )}
      </span>

      <div className="justify-self-end">
        {statusShown ? (
          <motion.span
            initial={fresh && !reduce ? { opacity: 0, scale: 0.85 } : false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="block"
          >
            <Status status={row.status} />
          </motion.span>
        ) : (
          <Bar className="h-6 w-18" />
        )}
      </div>
    </div>
  );
}

/* ---------------- Section ---------------- */

export default function ClaudeDemo() {
  const demoRef = useRef<HTMLDivElement>(null);
  // Demo shuru howar por koto ms; -1 = ekhono shuru hoyni
  const [clock, setClock] = useState(-1);
  const reduce = useReducedMotion() ?? false;

  // Demo ta screen-er ektu bhitore ashlei shuru theke chole. Puro-puri screen-er baire
  // gele theme gora-y ferot jay, tai upor ba nich, je kono section theke firlei abar chole.
  // Shob kichu ei ek ghori theke hishab.
  useEffect(() => {
    const demo = demoRef.current;
    if (!demo) return;

    let frame = 0;
    // true = baire theke eshe abar chalanor jonno toiri
    let armed = true;

    function play() {
      armed = false;

      // Kom-motion chaile shesh obostha-ta shoja dekhai
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setClock(T_END);
        return;
      }

      const startedAt = performance.now();
      const tick = (now: number) => {
        const t = now - startedAt;
        setClock(Math.min(t, T_END));
        if (t < T_END) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }

    // Screen-er nicher 30% bad diye bhitore ashle chalu
    const startObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && armed) play();
      },
      { rootMargin: "0px 0px -30% 0px" },
    );
    // Ekdom baire gele thamiye gora-y
    const resetObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) return;
      cancelAnimationFrame(frame);
      armed = true;
      setClock(-1);
    });
    startObserver.observe(demo);
    resetObserver.observe(demo);

    return () => {
      startObserver.disconnect();
      resetObserver.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  const typing = clock >= T_TYPE && clock < T_SEND;
  const typed = typing ? TYPED.slice(0, Math.floor((clock - T_TYPE) / TYPE_MS)) : "";
  const pasted = clock >= T_PASTE && clock < T_SEND;
  const pressing = clock >= T_SEND - 140 && clock < T_SEND;
  const working = clock >= T_SEND && clock < T_SYNCED;
  const rowShown = clock >= T_ROW;
  const saved = clock >= T_SAVED;
  const count = OLD_ROWS.length + (saved ? 1 : 0);

  const stepState = (from: number, to: number) => (clock >= to ? "done" : clock >= from ? "active" : "idle");

  return (
    // Nicher padding-e tab-er 90px dhora
    <section id="claude" className="mx-auto w-full max-w-294 px-6 pt-20 pb-42.5 text-white lg:pt-28 lg:pb-50.5">
      {/* Dashboard ar How it works-er moto chhoto label. Boro screen-e dan pashe chhoto lekha,
          nicher card-er dan kinara borabor; phone-e label-er niche. */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
        <h2 className="shrink-0 text-xs leading-7 font-semibold tracking-[0.14em] text-[#8a8a8a] uppercase">
          Works with Claude
        </h2>
        <p className="max-w-md text-base leading-relaxed text-pretty text-white/60 lg:text-lg">
          Claude reads the job page and saves it as an application, with the company, role, location
          and salary filled in. If you connected a Google Sheet, the row goes there too.
        </p>
      </div>

      <figure className="mt-8 md:mt-18.25">
        <figcaption className="sr-only">
          Example: you send Claude the link {LINK}. Claude reads the job page and JTracker saves{" "}
          {NEW_ROW.position} at {NEW_ROW.company} in {NEW_ROW.location} as applied, then adds it to your
          Google Sheet.
        </figcaption>

        <Reveal>
          <div ref={demoRef}>
            <Card
              eyebrow="From Claude to JTracker"
              title="Send Claude a link"
              accent={CLAUDE}
              // Upore-r lekha ta ki hoy bole, tai ekhane shudhu apnar kaj tuku
              note="Paste any job posting link and send it. Claude does the typing for you."
              cta={{ href: "/dashboard/settings", label: "Connect Claude" }}
              // Ei card mouse-e kat hoy na, rong-o bodlay na
              hover={false}
              beside={
                <div aria-hidden="true">
                  {/* Claude-er message box */}
                  <div className="flex h-14 items-center gap-3 rounded-full border border-white/8 bg-[#141414] py-2 pr-2 pl-4.5">
                    {/* Claude kaj korar shomoy logo ta dhire ghore */}
                    <BsClaude
                      className={`size-5 shrink-0 ${working ? "animate-[spin_2.4s_linear_infinite]" : ""}`}
                      style={{ color: CLAUDE }}
                    />
                    {/* Ashol input-er moto ek line: lekha lomba hole shurur dik baire chole jay,
                        cursor-er dik ta dekha jay. Box-er uchchota tai kokhono bodlay na. */}
                    <div className="flex min-w-0 flex-1 justify-end overflow-hidden text-[15px] leading-6 tracking-[-0.01em] whitespace-nowrap">
                      {typing ? (
                        <p className="flex-[1_0_auto]">
                          <span className="text-zinc-100">{typed}</span>
                          {/* Paste kora link, link-er moto neel */}
                          {pasted && <span className="text-[#8EC5F7]">{LINK}</span>}
                          <motion.span
                            animate={{ opacity: [1, 0] }}
                            transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
                            className="ml-px inline-block h-4.5 w-[1.5px] translate-y-0.75 rounded-full bg-white"
                          />
                        </p>
                      ) : (
                        <p className="min-w-0 flex-1 truncate text-zinc-500">Paste a job link</p>
                      )}
                    </div>
                    {/* Lekha thakle sada; pathanor thik age ektu chape */}
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-full transition duration-150 ${
                        typed ? "bg-white text-black" : "bg-white/8 text-zinc-500"
                      } ${pressing ? "scale-90" : ""}`}
                    >
                      <ArrowUp className="size-4" />
                    </span>
                  </div>

                  {/* Claude ki korche, tin dhap */}
                  <ol className="mt-6">
                    {STEPS.map(({ idle, active, from, to }) => {
                      const state = stepState(from, to);
                      return (
                        <Step key={idle} label={state === "active" ? active : idle} state={state} reduce={reduce} />
                      );
                    })}
                  </ol>
                </div>
              }
            >
              {/* Card-er nich-e JTracker-er Applications list, message box-er moto bhitore boshano.
                  Uchchota tin row-er shoman, tai notun row ashle card ta lomba hoy na.
                  Phone-e card-er kinarar dike ektu chhoray, na hole company-r nam kete jay. */}
              <div aria-hidden="true" className="-mx-3 mt-8 rounded-[20px] border border-white/8 bg-[#141414] p-2 sm:mx-0">
                <div className="flex items-center gap-2 px-3 pt-3 pb-2 sm:px-4">
                  <p className="text-sm font-semibold">Applications</p>
                  {/* Count bodlale notun shongkha niche theke uthe ashe */}
                  <span className="inline-flex h-5 items-center overflow-hidden rounded-full bg-white/6 px-2 text-xs text-zinc-400 tabular-nums">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={count}
                        initial={{ y: "120%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "-120%" }}
                        transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="block"
                      >
                        {count}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </div>

                <ul className="min-h-48">
                  <AnimatePresence initial={false}>
                    {rowShown && (
                      <motion.li
                        key="new"
                        // Lekha cholar shomoy row ta ektu ujjol, save hole baki gulor moto hoye jay
                        initial={{ height: 0, opacity: 0, backgroundColor: "rgba(255,255,255,0.05)" }}
                        animate={{
                          height: "auto",
                          opacity: 1,
                          backgroundColor: saved ? "rgba(255,255,255,0)" : "rgba(255,255,255,0.05)",
                        }}
                        transition={{
                          height: { duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] },
                          opacity: { duration: reduce ? 0 : 0.25 },
                          backgroundColor: { duration: reduce ? 0 : 1.6, ease: "easeOut" },
                        }}
                        className="overflow-hidden rounded-xl"
                      >
                        <Cells row={NEW_ROW} elapsed={clock - T_FIELDS} reduce={reduce} />
                      </motion.li>
                    )}
                  </AnimatePresence>
                  {OLD_ROWS.map((row) => (
                    <li key={row.company}>
                      <Cells row={row} reduce={reduce} />
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </div>
        </Reveal>
      </figure>
    </section>
  );
}
