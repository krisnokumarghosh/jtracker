"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button, Spinner } from "@heroui/react";
import { FaGoogle } from "react-icons/fa";

const APP_NAME = "JTracker"; // tomar app er nam ekhane change koro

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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#141414] px-4 text-white">
      <style>{`
        @keyframes lg-rise {
          from { opacity: 0; transform: translateY(14px); filter: blur(6px); }
          to   { opacity: 1; transform: translateY(0);    filter: blur(0); }
        }
        @keyframes lg-beam-in {
          from { opacity: 0; transform: scaleY(0.3); }
          to   { opacity: 1; transform: scaleY(1); }
        }
        @keyframes lg-beam-pulse {
          0%, 100% { opacity: 0.75; }
          50%      { opacity: 1; }
        }
        @keyframes lg-sweep {
          from { transform: translateX(-120%) skewX(-20deg); }
          to   { transform: translateX(320%) skewX(-20deg); }
        }
        .lg-rise    { animation: lg-rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .lg-beam-in { transform-origin: top; animation: lg-beam-in 1.4s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .lg-pulse   { animation: lg-beam-pulse 6s ease-in-out 1.4s infinite; }
        .lg-btn::after {
          content: "";
          position: absolute;
          inset: 0 auto 0 0;
          width: 30%;
          background: linear-gradient(90deg, transparent, rgba(0, 0, 0, 0.08), transparent);
          transform: translateX(-120%) skewX(-20deg);
          pointer-events: none;
        }
        .lg-btn:hover:not(:disabled)::after { animation: lg-sweep 0.9s ease-out; }
        @media (prefers-reduced-motion: reduce) {
          .lg-rise, .lg-beam-in, .lg-pulse { animation: none !important; }
          .lg-btn:hover:not(:disabled)::after { animation: none; }
        }
      `}</style>

      {/* subtle grid */}

      {/* light beam */}

      {/* card */}
      <section
        className="lg-rise relative w-full max-w-md rounded-3xl border border-white/10 bg-white/3 px-6 py-10 text-center shadow-2xl backdrop-blur-xl sm:px-10"
        style={{ animationDelay: "0.25s" }}
      >
        <h1
          className="lg-rise text-3xl font-semibold tracking-tight sm:text-4xl"
          style={{ animationDelay: "0.45s" }}
        >
          Welcome to {APP_NAME}
        </h1>

        <p
          className="lg-rise mt-3 text-sm text-white/60"
          style={{ animationDelay: "0.6s" }}
        >
          Sign in with your Google account to continue. New here? Your account
          is created automatically.
        </p>

        <div className="lg-rise mt-8" style={{ animationDelay: "0.75s" }}>
          <Button
            type="button"
            onClick={handleGoogleLogin}
            isDisabled={loading}
            aria-busy={loading}
            className="lg-btn relative flex h-12 w-full items-center justify-center gap-3 overflow-hidden rounded-xl border border-black/10 bg-white text-[15px] font-semibold text-black shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414] active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-90 disabled:hover:translate-y-0 disabled:hover:shadow-sm"
          >
            {loading ? (
              <Spinner size="sm" className="text-black" />
            ) : (
              <FaGoogle />
            )}
            <span>{loading ? "Signing in..." : "Continue with Google"}</span>
          </Button>

          <div className="min-h-10 pt-3" role="status" aria-live="polite">
            {message && <p className="text-sm text-red-400">{message}</p>}
          </div>
        </div>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}
