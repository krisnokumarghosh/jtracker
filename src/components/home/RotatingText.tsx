"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, animate, motion, useMotionValue, useReducedMotion } from "framer-motion";

// React Bits-er "Rotating Text" (reactbits.dev/c/text-animations/rotating-text) theke neya,
// hero-te ja lage shudhu tai: effect "slide", direction "up", highlight (#1C1C1C box),
// akkhor dhore bhag, shesh akkhor theke 0.025s por por, 2 second por por porer shobdo.
// Rong bodlay na: lekha bairer rong-i ney (hero-r headline-er moto).

// Akkhor gulo niche theke uthe ashe, purono gulo upore chole jay
const ENTER = { y: "100%", opacity: 0 };
const REST = { y: 0, opacity: 1 };
const LEAVE = { y: "-120%", opacity: 0 };
const CHAR_SPRING = { type: "spring", damping: 25, stiffness: 300 } as const;
// Box ta notun shobdo-r chowra-y spring kore bare/kome
const WIDTH_SPRING = { type: "spring", damping: 34, stiffness: 320 } as const;

// Server-e useLayoutEffect chole na, tai sheikhane useEffect
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function RotatingText({
  texts,
  interval = 2000,
  stagger = 0.025,
  className = "",
}: {
  texts: string[];
  /** Ek shobdo koto khon thake (ms) */
  interval?: number;
  /** Akkhor gulor majhe deri (second) */
  stagger?: number;
  /** Box-er rong, padding, kona */
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const contentRef = useRef<HTMLSpanElement>(null);
  const width = useMotionValue<number | "auto">("auto");
  const reduceMotion = useReducedMotion();

  const chars = useMemo(() => Array.from(texts[index] ?? ""), [texts, index]);

  // Purono shobdo ekhono chole jacche kina. Dhir phone-e (frame kom) chole jete 2 second-er
  // beshi lagle porer shobdo ta opekkha kore, noile majher shobdo baad pore jay.
  const leavingRef = useRef(false);
  const waitingRef = useRef(false);

  const advance = useCallback(() => {
    leavingRef.current = true;
    setIndex((i) => (i + 1) % texts.length);
  }, [texts.length]);

  // Protiti shobdo bodlano-r interval por porer ta (React Bits-er moto), shesh-er por abar prothom
  useEffect(() => {
    const id = setTimeout(() => {
      if (leavingRef.current) waitingRef.current = true;
      else advance();
    }, interval);
    return () => clearTimeout(id);
  }, [index, interval, advance]);

  function onLeft() {
    leavingRef.current = false;
    if (waitingRef.current) {
      waitingRef.current = false;
      advance();
    }
  }

  // Vitorer lekha-r chowra mepe box-er chowra thik kori. Prothom bar shoja boshai,
  // tarpor spring kore. Kom-motion chaile shoja.
  useIsomorphicLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    let controls: ReturnType<typeof animate> | null = null;
    let settled = false;
    const fit = () => {
      const target = content.offsetWidth + 1;
      controls?.stop();
      if (!settled || reduceMotion) {
        settled = true;
        width.set(target);
        return;
      }
      controls = animate(width, target, WIDTH_SPRING);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(content);
    return () => {
      observer.disconnect();
      controls?.stop();
    };
  }, [reduceMotion, width]);

  return (
    <MotionConfig reducedMotion="user">
      {/* box-content: chowra shudhu lekha-r, padding tar baire */}
      <motion.span
        style={{ width }}
        className={`relative box-content flex flex-nowrap justify-center overflow-hidden ${className}`}
      >
        <span ref={contentRef} className="flex shrink-0 whitespace-pre">
          {/* wait: purono shobdo puro chole gele tarpor notun ta ashe */}
          <AnimatePresence mode="wait" initial={false} onExitComplete={onLeft}>
            {/* overflow-hidden + pb: akkhor gulo ei ghor-er niche/upore lukay, p, y-er lej kate na */}
            <motion.span key={index} className="inline-flex overflow-hidden pb-[0.12em]">
              {chars.map((char, i) => {
                const delay = (chars.length - 1 - i) * stagger;
                return (
                  <motion.span
                    key={i}
                    initial={ENTER}
                    animate={REST}
                    exit={LEAVE}
                    transition={{ ...CHAR_SPRING, delay }}
                    className="inline-block"
                  >
                    {char}
                  </motion.span>
                );
              })}
            </motion.span>
          </AnimatePresence>
        </span>
      </motion.span>
    </MotionConfig>
  );
}
