import type { ReactNode } from "react";
import { FaLinkedin, FaGithub } from "react-icons/fa6";
import Logo from "../logo";
import Reveal from "./Reveal";

const LINKEDIN_URL = "https://www.linkedin.com/in/krisno-ghosh/";
const GITHUB_URL = "https://github.com/krisnokumarghosh";

/* Pill used for LinkedIn / GitHub */
const chipBase =
  "group inline-flex items-center gap-0 rounded-full bg-[#1f1f1f] px-4 py-2.5 " +
  "text-sm font-semibold text-zinc-200 outline-none transition-colors duration-300 " +
  "hover:bg-[#2a2a2a] hover:text-white focus-visible:ring-2 focus-visible:ring-white/60";

/* Icon that slides in from the left on hover / keyboard focus */
function SlideIcon({ children }: { children: ReactNode }) {
  return (
    <span className="flex max-w-0 items-center overflow-hidden opacity-0 transition-all duration-300 ease-out group-hover:mr-2 group-hover:max-w-5 group-hover:opacity-100 group-focus-visible:mr-2 group-focus-visible:max-w-5 group-focus-visible:opacity-100">
      {children}
    </span>
  );
}

export default function Footer() {
  return (
    <footer className="w-full overflow-hidden bg-[#141414] text-white">
      {/* Thin line between page content and footer */}
      <div className="h-0.5 w-full bg-white/5" />

      <div className="flex min-h-screen flex-col justify-between py-20 lg:py-24">
        {/* ============ Top: call-out (inside container) ============ */}
        <div className="mx-auto w-full max-w-294 px-6">
          <Reveal>
            <p className="mb-10 text-xl font-medium leading-snug tracking-[-0.02em] text-zinc-100 sm:text-2xl">
              Applying everywhere, remembering nothing?
              <br />
              Let&apos;s put every application in one place.
            </p>
          </Reveal>
        </div>

        {/* ============ Full-bleed watermark (edge to edge) ============ */}
        <Reveal variant="rise-far" className="my-14 w-full lg:my-0">
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 190"
            className="block w-full select-none"
          >
            <text
              x={0}
              y={172}
              textLength={1000}
              lengthAdjust="spacing"
              fontSize={236}
              fontWeight={800}
              letterSpacing={-8}
              fontFamily="inherit"
              className="fill-white/[0.07] transition-[fill] duration-700 hover:fill-white/[0.14]"
            >
              JTracker
            </text>
          </svg>
        </Reveal>

        {/* ============ Bottom: subtitle, chips, legal bar ============ */}
        <div className="mx-auto w-full max-w-294 px-6">
          <Reveal>
            <p className="flex items-center gap-2 text-lg font-normal tracking-[-0.01em] text-zinc-400 sm:text-xl">
              <Logo/>
              Track every application. Land the offer.
            </p>
          </Reveal>

          <Reveal delay={80} className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noreferrer"
              className={chipBase}
            >
              <SlideIcon>
                <FaLinkedin className="size-3.5 shrink-0" />
              </SlideIcon>
              <span>LinkedIn</span>
            </a>

            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className={chipBase}
            >
              <SlideIcon>
                <FaGithub className="size-3.5 shrink-0" />
              </SlideIcon>
              <span>GitHub</span>
            </a>
          </Reveal>

          {/* Divider draws in from the left */}
          <Reveal variant="draw" className="mt-14 h-px w-full bg-white/10" />

          <div className="mt-6 flex flex-col items-start justify-between gap-4 text-sm text-zinc-400 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} JTracker. All rights reserved.</p>

            <div className="flex items-center gap-5">
              <p className="transition-colors hover:text-white">
                Privacy Policy
              </p>
              <p className="transition-colors hover:text-white">
                Cookie Preferences
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}