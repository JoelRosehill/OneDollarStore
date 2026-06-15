import type { CSSProperties } from "react";

interface Card {
  text: string;
  left: number; // % across the rail
  drop: number; // string length in px
  amp: number; // sway amplitude (unitless, ~ degrees of peak swing)
  dur: number; // sway duration (s)
  delay: number; // negative so cards start mid-swing, desynced
  tone: string; // paper tone
  mobile: boolean; // show on small screens (only 3 fit comfortably)
}

// Decorative bunting. Short copy, no em-dashes (taste-skill 9.G).
// Each card sways a different amount at a different speed/phase, so the row
// drifts irregularly like a light wind rather than swinging in lockstep.
// On mobile only the 3 `mobile` cards show, evenly spread (15 / 50 / 85).
const CARDS: Card[] = [
  { text: "Open daily", left: 15, drop: 26, amp: 3, dur: 5.3, delay: -0.4, tone: "#ece3cf", mobile: true },
  { text: "New tool today!", left: 32, drop: 44, amp: 4.5, dur: 6.7, delay: -2.1, tone: "#e8dcc0", mobile: false },
  { text: "Everything 99¢", left: 50, drop: 20, amp: 2.4, dur: 4.6, delay: -1.2, tone: "#efe7d4", mobile: true },
  { text: "Built on stream", left: 68, drop: 40, amp: 4, dur: 7.4, delay: -3.3, tone: "#e6dcc6", mobile: false },
  { text: "Grab a crate", left: 85, drop: 30, amp: 3.4, dur: 5.9, delay: -0.8, tone: "#eadfca", mobile: true },
];

export function HangingPostcards() {
  return (
    <div className="postcard-rail relative mx-auto h-24 max-w-[1200px] px-4 sm:h-28 md:h-32">
      {/* the taut horizontal string */}
      <div className="absolute left-4 right-4 top-0 h-px bg-gradient-to-r from-transparent via-[#caa977]/70 to-transparent" />

      {CARDS.map((c) => (
        <div
          key={c.text}
          className={`absolute top-0 ${c.mobile ? "" : "hidden sm:block"}`}
          style={{ left: `${c.left}%`, transform: "translateX(-50%)" }}
        >
          {/* swinging group: string + pin + card, pivoting at the rail */}
          <div
            className="postcard flex flex-col items-center"
            style={
              {
                "--amp": `${c.amp}`,
                "--sway-dur": `${c.dur}s`,
                "--sway-delay": `${c.delay}s`,
              } as CSSProperties
            }
          >
            <div className="w-px bg-[#b89567]" style={{ height: `${c.drop}px` }} />
            <div className="relative -mt-px">
              {/* brass pin */}
              <span className="absolute -top-1 left-1/2 z-10 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#d6b25e] shadow-[inset_0_-1px_0_rgba(0,0,0,0.35),0_1px_2px_rgba(0,0,0,0.5)]" />
              <div
                className="select-none whitespace-nowrap rounded-[6px] px-2.5 py-1.5 text-walnut-900 shadow-[2px_4px_10px_-4px_rgba(0,0,0,0.7)] ring-1 ring-black/15 sm:px-3 sm:py-2"
                style={{ backgroundColor: c.tone }}
              >
                <span className="font-chalk text-base font-bold leading-none sm:text-lg">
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
