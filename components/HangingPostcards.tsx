"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, Draggable, InertiaPlugin);

interface Card {
  text: string;
  left: number; // % across the rail
  drop: number; // string length in px
  tilt: number; // resting tilt for a hand-pinned look
  tone: string; // paper tone
}

// Decorative bunting. Short copy, no em-dashes (taste-skill 9.G).
const CARDS: Card[] = [
  { text: "Open daily", left: 8, drop: 26, tilt: -3, tone: "#ece3cf" },
  { text: "New tool today!", left: 27, drop: 44, tilt: 2, tone: "#e8dcc0" },
  { text: "Everything 99¢", left: 48, drop: 20, tilt: -2, tone: "#efe7d4" },
  { text: "Built on stream", left: 69, drop: 40, tilt: 3, tone: "#e6dcc6" },
  { text: "Grab a crate", left: 88, drop: 30, tilt: -2, tone: "#eadfca" },
];

export function HangingPostcards() {
  const rail = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(".postcard");
        if (!cards.length) return;

        // Per-card eased rotation setter and a mass-like multiplier.
        const setters = cards.map((c) =>
          gsap.quickTo(c, "rotation", { duration: 0.55, ease: "power3.out" }),
        );
        const mults = cards.map((_, i) => 0.7 + ((i * 7) % 5) * 0.16);
        const MAX = 16;
        const paused = new Set<number>();

        // Gentle settle back to hanging shortly after scrolling stops.
        let restCall: ReturnType<typeof gsap.delayedCall> | null = null;

        const trigger = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            const v = self.getVelocity();
            cards.forEach((_, i) => {
              if (paused.has(i)) return;
              const target = gsap.utils.clamp(
                -MAX,
                MAX,
                v * -0.006 * mults[i],
              );
              setters[i](target);
            });
            restCall?.kill();
            restCall = gsap.delayedCall(0.12, () => {
              cards.forEach((_, i) => {
                if (!paused.has(i)) setters[i](0);
              });
            });
          },
        });

        // Grab-and-fling physics: pendulum that swings back to hanging.
        const draggables = cards.map((card, i) =>
          Draggable.create(card, {
            type: "rotation",
            inertia: true,
            bounds: { minRotation: -82, maxRotation: 82 },
            dragResistance: 0.08,
            snap: () => 0, // gravity: settle back to hanging
            onPress() {
              paused.add(i);
            },
            onThrowComplete() {
              paused.delete(i);
            },
            onRelease() {
              // Fallback so a click with no throw still resumes scroll-sway.
              gsap.delayedCall(0.7, () => paused.delete(i));
            },
          }),
        );

        return () => {
          restCall?.kill();
          trigger.kill();
          draggables.forEach((d) => d[0]?.kill());
        };
      });
    },
    { scope: rail },
  );

  return (
    <div
      ref={rail}
      className="postcard-rail pointer-events-none relative z-30 mx-auto h-28 max-w-[1200px] px-4 md:h-32"
    >
      {/* the taut horizontal string */}
      <div className="absolute left-4 right-4 top-0 h-px bg-gradient-to-r from-transparent via-[#caa977]/70 to-transparent" />

      {CARDS.map((c, i) => (
        <div
          key={c.text}
          className="absolute top-0"
          style={{ left: `${c.left}%`, transform: "translateX(-50%)" }}
        >
          {/* swinging group: string + pin + card, pivoting at the rail */}
          <div
            className="postcard pointer-events-auto flex flex-col items-center"
            style={{ rotate: `${c.tilt}deg` }}
          >
            <div
              className="w-px bg-[#b89567]"
              style={{ height: `${c.drop}px` }}
            />
            <div className="relative -mt-px">
              {/* brass pin */}
              <span className="absolute -top-1 left-1/2 z-10 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#d6b25e] shadow-[inset_0_-1px_0_rgba(0,0,0,0.35),0_1px_2px_rgba(0,0,0,0.5)]" />
              <div
                className="select-none rounded-[6px] px-3 py-2 text-walnut-900 shadow-[2px_4px_10px_-4px_rgba(0,0,0,0.7)] ring-1 ring-black/15"
                style={{ backgroundColor: c.tone }}
              >
                <span className="font-chalk text-lg font-bold leading-none">
                  {c.text}
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
