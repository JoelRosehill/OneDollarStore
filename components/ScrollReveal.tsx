"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Reveals `.reveal-card` descendants as they scroll into view, batched so a row
 * staggers in together (taste-skill 5.C: enter-on-scroll, no pin/scrub).
 * Under reduced motion nothing is hidden, so content is always visible.
 */
export function ScrollReveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>(".reveal-card");
        if (!items.length) return;

        gsap.set(items, { opacity: 0, y: 42 });
        const batch = ScrollTrigger.batch(items, {
          start: "top 90%",
          once: true,
          onEnter: (els) =>
            gsap.to(els, {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: "power3.out",
              stagger: 0.09,
              overwrite: true,
            }),
        });

        return () => batch.forEach((b) => b.kill());
      });
    },
    { scope },
  );

  return (
    <div ref={scope} className={className}>
      {children}
    </div>
  );
}
