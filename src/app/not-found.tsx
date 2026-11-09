import type { Metadata } from "next";
import NotFoundBackButton from "@/components/common/NotFoundBackButton";

export const metadata: Metadata = {
  title: "404 | Page not found",
};

/*
  Animation notes (built for low-end devices):
  - Pure CSS, no JS and no animation library, so nothing extra to download or run.
  - Only `transform` and `opacity` are animated. Both run on the GPU compositor
    and never trigger layout or paint.
  - No blur, shadow or filter animations (those are the expensive ones).
  - A single, very small idle float on the "0". Everything else plays once.
  - Fully disabled for users who prefer reduced motion.
*/
const css = `
@keyframes nf-rise {
  from { opacity: 0; transform: translate3d(0, 56px, 0); }
  to   { opacity: 1; transform: translate3d(0, 0, 0); }
}
@keyframes nf-fade {
  from { opacity: 0; transform: translate3d(0, 14px, 0); }
  to   { opacity: 1; transform: translate3d(0, 0, 0); }
}
@keyframes nf-float {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50%      { transform: translate3d(0, -10px, 0); }
}
.nf-rise { animation: nf-rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
.nf-fade { animation: nf-fade 0.8s cubic-bezier(0.22, 1, 0.36, 1) both; }
.nf-float { animation: nf-float 7s ease-in-out 1.6s infinite; }

@media (prefers-reduced-motion: reduce) {
  .nf-rise, .nf-fade, .nf-float { animation: none; }
}
`;

export default function NotFound() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#141414] px-6 text-center">
      <style>{css}</style>

      {/* Giant 404 (each digit rises in one after another) */}
      <h1
        aria-label="404"
        className="flex select-none items-center justify-center text-[clamp(7rem,33vw,38rem)] font-light leading-[0.8] tracking-[-0.02em] text-[#474747]"
      >
        <span
          aria-hidden="true"
          className="nf-rise inline-block"
          style={{ animationDelay: "0ms" }}
        >
          4
        </span>

        <span
          aria-hidden="true"
          className="nf-rise inline-block"
          style={{ animationDelay: "120ms" }}
        >
          <span className="nf-float inline-block">0</span>
        </span>

        <span
          aria-hidden="true"
          className="nf-rise inline-block"
          style={{ animationDelay: "240ms" }}
        >
          4
        </span>
      </h1>

      <p
        className="nf-fade mt-10 max-w-md text-sm text-zinc-400 sm:mt-14 sm:text-base"
        style={{ animationDelay: "600ms" }}
      >
        Not all those who wander are lost. You, unfortunately, are.
      </p>

      <div className="nf-fade mt-8" style={{ animationDelay: "750ms" }}>
        <NotFoundBackButton />
      </div>
    </main>
  );
}
