"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button, Spinner } from "@heroui/react";
import { FaGoogle } from "react-icons/fa6";

const APP_NAME = "JTracker";

/*
  Light animation: only `transform` + `opacity`, played once.
  No blur / filter / backdrop-blur, no infinite loops, no shimmer sweep.
*/
const css = `
@keyframes lg-in {
  from { opacity: 0; transform: translate3d(0, 12px, 0); }
  to   { opacity: 1; transform: translate3d(0, 0, 0); }
}
.lg-in { animation: lg-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
@media (prefers-reduced-motion: reduce) {
  .lg-in { animation: none; }
}
`;

// Dashboard er chobi, shob data banano
// Chart er line, ar tar nicher bhora ongsho
const LINE =
  "M0 78 C30 74 45 56 75 58 S125 76 155 60 S205 26 235 34 S285 52 315 36 S370 10 400 8";
const AREA = `${LINE} L400 96 L0 96 Z`;

// Shob card er eki chehara. Mouse rakhle ektu upore othe.
const tile =
  "lg-in rounded-3xl bg-[#1c1c1c] transition-[translate] duration-300 ease-out hover:-translate-y-1";

// Sudhu sajanor jonno, tai screen reader theke lukano
function Preview() {
  return (
    <div aria-hidden="true" className="grid w-full grid-cols-2 gap-3 sm:gap-4">
      {/* Mash er application, chart shoho */}
      <div
        className={`col-span-2 overflow-hidden ${tile}`}
        style={{ animationDelay: "120ms" }}
      >
        <div className="flex items-start justify-between p-5 pb-0 sm:p-6 sm:pb-0">
          <div>
            <p className="text-xs text-zinc-400">Applications this month</p>
            <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
              24
            </p>
          </div>
          <span className="rounded-full bg-white/8 px-3 py-1 text-xs font-medium text-zinc-200">
            +6 this week
          </span>
        </div>

        <svg
          viewBox="0 0 400 96"
          preserveAspectRatio="none"
          className="mt-3 block h-24 w-full"
        >
          <defs>
            <linearGradient id="lg-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={AREA} fill="url(#lg-area)" />
          <path
            d={LINE}
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Interview, gol ring */}
      <div
        className={`flex flex-col justify-between gap-4 p-5 ${tile}`}
        style={{ animationDelay: "200ms" }}
      >
        <p className="text-xs text-zinc-400">Interviews</p>
        <div className="relative size-20 self-center">
          <svg viewBox="0 0 36 36" className="size-full -rotate-90">
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke="#ffffff14"
              strokeWidth="3.5"
            />
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke="#b9a0f3"
              strokeWidth="3.5"
              strokeLinecap="round"
              pathLength="24"
              strokeDasharray="5 24"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-2xl font-semibold">
            5
          </span>
        </div>
        <p className="text-center text-xs text-zinc-500">out of 24 applied</p>
      </div>

      {/* Follow-up, holud card */}
      <div
        className={`flex flex-col justify-between gap-4 p-5 text-[#141414] ${tile} bg-[#f7e78f]!`}
        style={{ animationDelay: "280ms" }}
      >
        <p className="text-xs font-medium text-black/60">Follow up today</p>
        <div>
          <p className="text-4xl font-semibold tracking-tight sm:text-5xl">
            14
          </p>
          <p className="text-sm font-medium">days of silence</p>
        </div>
        <p className="truncate text-xs text-black/60">Oakridge</p>
      </div>
    </div>
  );
}

function LoginContent() {
  const urlError = useSearchParams().get("error");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Google theke Back press korle (bfcache) loading reset kore dey
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) setLoading(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const handleGoogleLogin = async () => {
    if (loading) return;

    setError(null);
    setLoading(true);

    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard/home",
      errorCallbackURL: "/login",
    });

    // Success hole browser Google e redirect hoy, tai loading cholte thake.
    // Shudhu error hole loading bondho hoy.
    if (error) {
      console.log("signIn error:", error);
      setError(
        "Could not start Google sign in. Check your connection and try again.",
      );
      setLoading(false);
    }
  };

  const message =
    error ??
    (urlError
      ? "Sign in failed. Please try again with your Google account."
      : null);

  return (
    // Layout e agei <main> ache, tai ekhane div.
    // Phone e upor-niche, boro screen e pashapashi.
    <div className="flex min-h-svh items-center justify-center bg-[#141414] px-5 py-28 text-white">
      <style>{css}</style>

      <div className="grid w-full max-w-md items-center gap-14 lg:max-w-6xl lg:grid-cols-2 lg:gap-20">
        <section className="text-center lg:text-left">
          <h1 className="lg-in text-4xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Your job search,{" "}
            <span className="text-zinc-500">in one place.</span>
          </h1>

          <p
            className="lg-in mx-auto mt-5 max-w-sm text-base leading-relaxed text-balance text-zinc-400 lg:mx-0"
            style={{ animationDelay: "80ms" }}
          >
            Sign in to {APP_NAME} to track every application and know when to
            follow up.
          </p>

          {/* Action */}
          <div
            className="lg-in mx-auto mt-9 max-w-sm lg:mx-0"
            style={{ animationDelay: "160ms" }}
          >
            <Button
              type="button"
              onClick={handleGoogleLogin}
              isDisabled={loading}
              aria-busy={loading}
              className="flex h-13 w-full items-center justify-center gap-3 rounded-full bg-white text-[15px] font-semibold text-black transition-[background-color,transform] duration-200 hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-80"
            >
              {loading ? (
                <Spinner size="sm" className="text-black" />
              ) : (
                <FaGoogle />
              )}
              <span>{loading ? "Signing in..." : "Continue with Google"}</span>
            </Button>

            <div role="status" aria-live="polite">
              {message && (
                <p className="lg-in mt-4 rounded-2xl bg-red-500/10 px-4 py-3 text-sm leading-relaxed text-red-300">
                  {message}
                </p>
              )}
            </div>

            <p className="mt-4 text-xs leading-relaxed text-balance text-zinc-500">
              New here? Your account is created automatically the first time you
              sign in.
            </p>
          </div>
        </section>

        <Preview />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}
