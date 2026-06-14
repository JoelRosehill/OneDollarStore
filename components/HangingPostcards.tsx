"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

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

interface Pend {
  el: HTMLElement;
  rest: number;
  phase: number;
  freq: number;
  breeze: number;
  mult: number;
  angle: number;
  vel: number;
  dragging: boolean;
  pivotX: number;
  pivotY: number;
  lastA: number;
  lastT: number;
}

export function HangingPostcards() {
  const rail = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Reduced motion: just sit at the resting tilt, no animation.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.utils
          .toArray<HTMLElement>(".postcard")
          .forEach((el, i) => gsap.set(el, { rotation: CARDS[i]?.tilt ?? 0 }));
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const els = gsap.utils.toArray<HTMLElement>(".postcard");
        if (!els.length) return;

        const ps: Pend[] = els.map((el, i) => {
          const c = CARDS[i];
          return {
            el,
            rest: c?.tilt ?? 0,
            phase: i * 1.3,
            freq: 0.55 + i * 0.11, // each card sways at its own pace
            breeze: 2.3 + (i % 3) * 0.8, // gentle idle amplitude (deg)
            mult: 0.8 + (i % 4) * 0.12, // "mass" variation
            angle: c?.tilt ?? 0,
            vel: 0,
            dragging: false,
            pivotX: 0,
            pivotY: 0,
            lastA: c?.tilt ?? 0,
            lastT: 0,
          };
        });
        ps.forEach((p) => gsap.set(p.el, { rotation: p.angle }));

        // Scrolling gives the cards a push.
        const st = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            const imp = gsap.utils.clamp(-90, 90, self.getVelocity() * -0.03);
            ps.forEach((p) => {
              if (!p.dragging) p.vel += imp * p.mult * 0.12;
            });
          },
        });

        // Damped-spring pendulum integrator, driven by a soft breeze.
        const tick = (time: number, dt: number) => {
          const dtSec = Math.min(dt / 1000, 0.05) || 0.016;
          const stiffness = 7;
          const damping = 1.4;
          for (const p of ps) {
            if (p.dragging) continue;
            const target = p.rest + Math.sin(time * p.freq + p.phase) * p.breeze;
            const acc = -stiffness * (p.angle - target) - damping * p.vel;
            p.vel = gsap.utils.clamp(-260, 260, p.vel + acc * dtSec);
            p.angle += p.vel * dtSec;
            gsap.set(p.el, { rotation: p.angle });
          }
        };
        gsap.ticker.add(tick);

        // Grab and pull a card directly (maps pointer position to swing angle).
        let active: Pend | null = null;

        const onDown = (e: PointerEvent) => {
          const target = e.target as HTMLElement;
          const p = ps.find((pp) => pp.el.contains(target));
          if (!p) return;
          active = p;
          p.dragging = true;
          const r = p.el.getBoundingClientRect();
          p.pivotX = r.left + r.width / 2;
          p.pivotY = r.top;
          p.lastA = p.angle;
          p.lastT = performance.now();
          e.preventDefault();
        };

        const onMove = (e: PointerEvent) => {
          if (!active) return;
          const dx = e.clientX - active.pivotX;
          const dy = Math.max(e.clientY - active.pivotY, 1);
          const a = gsap.utils.clamp(
            -72,
            72,
            (Math.atan2(dx, dy) * 180) / Math.PI,
          );
          const now = performance.now();
          const dts = Math.max((now - active.lastT) / 1000, 0.001);
          active.vel = (a - active.lastA) / dts; // release velocity = flick
          active.lastA = a;
          active.lastT = now;
          active.angle = a;
          gsap.set(active.el, { rotation: a });
        };

        const onUp = () => {
          if (!active) return;
          active.vel = gsap.utils.clamp(-320, 320, active.vel);
          active.dragging = false;
          active = null;
        };

        ps.forEach((p) => p.el.addEventListener("pointerdown", onDown));
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);

        return () => {
          gsap.ticker.remove(tick);
          st.kill();
          ps.forEach((p) => p.el.removeEventListener("pointerdown", onDown));
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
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

      {CARDS.map((c) => (
        <div
          key={c.text}
          className="absolute top-0"
          style={{ left: `${c.left}%`, transform: "translateX(-50%)" }}
        >
          {/* swinging group: string + pin + card, pivoting at the rail */}
          <div className="postcard pointer-events-auto flex flex-col items-center">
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
