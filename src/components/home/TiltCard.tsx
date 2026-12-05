"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Mouse rakhle card ta mouse-er dike kat hoy, shorale abar shoja.
// Kat howar dhoron ta React Bits-er "Holo Card" theke, shudhu foil ar glitter chara:
// https://reactbits.dev/components/holo-card
// Copyright (c) 2026 David Haz, MIT + Commons Clause License:
// https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md
//
// Touch screen-e hover nai, tai phone-e kichui chole na.

const PERSPECTIVE = 1600;
const TILT = 9; // degree
const LIFT = 1.02;

type Spring = { value: number; speed: number; stiffness: number; damping: number };

const makeSpring = (value: number, stiffness: number, damping: number): Spring => ({
  value,
  speed: 0,
  stiffness,
  damping,
});

// Spring ta target-er dike dt second egiye dey
function move(spring: Spring, target: number, dt: number) {
  const steps = Math.ceil(dt * 240);
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    spring.speed += ((target - spring.value) * spring.stiffness - spring.speed * spring.damping) * h;
    spring.value += spring.speed * h;
  }
}

export default function TiltCard({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const card = cardRef.current;
    if (!root || !card) return;

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHover || reduce) return;

    let frame = 0;
    let last = 0;

    const pointer = { x: 0.5, y: 0.5, inside: false };
    const tiltX = makeSpring(0, 150, 16);
    const tiltY = makeSpring(0, 150, 16);
    const lift = makeSpring(1, 320, 30);

    function tick(time: number) {
      const dt = Math.min(1 / 30, Math.max(1 / 240, (time - last) / 1000));
      last = time;

      const { x, y, inside } = pointer;
      const toX = inside ? (0.5 - y) * 2 * TILT : 0;
      const toY = inside ? (x - 0.5) * 2 * TILT : 0;
      move(tiltX, toX, dt);
      move(tiltY, toY, dt);
      move(lift, inside ? LIFT : 1, dt);

      const motion =
        Math.abs(tiltX.speed) +
        Math.abs(tiltY.speed) +
        Math.abs(lift.speed) * 40 +
        Math.abs(tiltX.value - toX) +
        Math.abs(tiltY.value - toY);

      // Sthir hoye gele thame, mouse norle abar shuru
      const resting = motion < 0.02;
      card!.style.transform =
        resting && !inside
          ? ""
          : `perspective(${PERSPECTIVE}px) scale(${lift.value}) rotateX(${tiltX.value}deg) rotateY(${tiltY.value}deg)`;

      frame = resting ? 0 : requestAnimationFrame(tick);
    }

    function wake() {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function follow(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      // root nije kat hoy na, tai map ta kape na
      const box = root!.getBoundingClientRect();
      pointer.x = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
      pointer.y = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height));
      pointer.inside = true;
      wake();
    }

    function leave() {
      if (!pointer.inside) return;
      pointer.inside = false;
      wake();
    }

    root.addEventListener("pointerenter", follow);
    root.addEventListener("pointermove", follow);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("pointercancel", leave);

    return () => {
      cancelAnimationFrame(frame);
      card.style.transform = "";
      root.removeEventListener("pointerenter", follow);
      root.removeEventListener("pointermove", follow);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("pointercancel", leave);
    };
  }, []);

  return (
    <div ref={rootRef} className="min-w-0">
      <div ref={cardRef} className={`h-full ${className}`}>
        {children}
      </div>
    </div>
  );
}
