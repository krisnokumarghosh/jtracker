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
    <main
      className="relative flex min-h-screen items-center justify-center bg-[#141414] px-4 py-16 text-white"
     
    >
      <style>{css}</style>

     
      <section className="lg-in w-full max-w-105 rounded-2xl border border-white/10 bg-[#1a1a1a] p-8 sm:p-10">
        {/* Brand */}
        <div
          className="lg-in flex flex-col items-center text-center"
          style={{ animationDelay: "80ms" }}
        >
       

          <h1 className="mt-6 text-2xl font-semibold tracking-tight sm:text-[1.65rem]">
            Sign in to {APP_NAME}
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            Track every application and stay on top of your job search.
          </p>
        </div>

        {/* Action */}
        <div className="lg-in mt-8" style={{ animationDelay: "160ms" }}>
          <Button
            type="button"
            onClick={handleGoogleLogin}
            isDisabled={loading}
            aria-busy={loading}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-white text-[15px] font-semibold text-black transition-[background-color,transform] duration-200 hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1a1a1a] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-80"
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
              <p className="lg-in mt-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3.5 py-2.5 text-left text-sm text-red-300">
                {message}
              </p>
            )}
          </div>
        </div>

        {/* Footer note */}
        <div
          className="lg-in mt-8 border-t border-white/10 pt-6 text-center text-xs leading-relaxed text-zinc-500"
          style={{ animationDelay: "240ms" }}
        >
          New here? Your account is created automatically the first time you
          sign in.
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