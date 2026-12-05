"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";

// Robot ta proti frame-e canvas-e aka hoy. Phone-e eta dekhai jay na, tai okhane
// code-o namano hoy na. Boro screen-e-o chokher baire gele theme thake.
const RoboHead = dynamic(() => import("@/lib/robo"), { ssr: false });

const SIZE = 45;
const WIDE = "(min-width: 48rem)"; // Tailwind-er md

function watchWidth(onChange: () => void) {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// className: bairer jayga (age lekhar pashe ml-2 chilo, ekhon hero-te majhe boshe)
export default function HeroRobot({ className = "ml-2" }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  const isWide = useSyncExternalStore(
    watchWidth,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { rootMargin: "80px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    // Jayga ta age thekei rakha, jate robot ashle lekha na nore
    <span
      ref={ref}
      style={{ width: SIZE, height: SIZE }}
      className={`${className} hidden items-center align-middle md:inline-flex`}
    >
      {isWide && <RoboHead size={SIZE} paused={!onScreen} />}
    </span>
  );
}
