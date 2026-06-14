"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Swings its child like something hanging on a string: scroll velocity tilts it,
 * and it settles back to rest when scrolling stops. Same pendulum idea as the
 * hanging postcards, for a single element (e.g. the product price tag).
 */
export function ScrollSwing({
  children,
  className,
  max = 11,
  origin = "top center",
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
  origin?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const el = ref.current;
        if (!el) return;
        const set = gsap.quickTo(el, "rotation", {
          duration: 0.6,
          ease: "power3.out",
        });
        let restCall: ReturnType<typeof gsap.delayedCall> | null = null;
        const st = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            set(gsap.utils.clamp(-max, max, self.getVelocity() * -0.005));
            restCall?.kill();
            restCall = gsap.delayedCall(0.15, () => set(0));
          },
        });
        return () => {
          restCall?.kill();
          st.kill();
        };
      });
    },
    { scope: ref, dependencies: [max] },
  );

  return (
    <div
      ref={ref}
      className={className}
      style={{ transformOrigin: origin, display: "inline-block" }}
    >
      {children}
    </div>
  );
}
