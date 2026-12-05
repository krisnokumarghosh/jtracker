"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Website-er page gulo-te (home, login) mouse wheel-er scroll ta narom kore:
// page ta lafiye na giye halka kore thame. Lenis ashol window scroll-i chalay, tai
// scroll event, IntersectionObserver (Reveal), HowItWorks-er card stack shob agertai kaj kore.
// Dashboard-e jay na: ei layout theke berole destroy hoy.
// Phone-e touch scroll native-i thake (Lenis-er default), kom-motion chaile chalu-i hoy na.
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      autoRaf: true,
      // #section link-e click korleo narom kore jay
      anchors: true,
    });

    return () => lenis.destroy();
  }, []);

  return null;
}
