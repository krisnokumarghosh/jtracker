"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealProps = {
  children?: ReactNode;
  /** rise: lekha, rise-far: boro watermark, draw: divider line */
  variant?: "rise" | "rise-far" | "draw";
  /** ms */
  delay?: number;
  className?: string;
};

// Screen-e ashle ekbar animate kore. Ekhane shudhu "kokhon" ta thik hoy, animation ta
// globals.css-er .reveal — CSS transform/opacity, tai phone scroll korar shomoy atke na.
export default function Reveal({
  children,
  variant = "rise",
  delay = 0,
  className = "",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // 40px dhuklei shuru. Footer-er nicher padding 80px, tai shesh element-o shobshomoy dhore.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-variant={variant}
      data-shown={shown || undefined}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`reveal ${className}`}
    >
      {children}
    </div>
  );
}
