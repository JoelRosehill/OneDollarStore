import type { CSSProperties } from "react";

interface Card {
  text: string;
  left: number; // % across the rail
  drop: number; // string length in px
  tilt: number; // resting tilt
  amp: number; // sway amplitude (deg)
  dur: number; // sway duration (s)
  delay: number; // negative so cards start mid-swing, desynced
  tone: string; // paper tone
}

// Decorative bunting. Short copy, no em-dashes (taste-skill 9.G).
// Each card sways at its own speed/phase so the row reads like a breeze.
const CARDS: Card[] = [
  { text: "Open daily", left: 8, drop: 26, tilt: -3, amp: 4, dur: 3.8, delay: -0.2, tone: "#ece3cf" },
  { text: "New tool today!", left: 27, drop: 44, tilt: 2, amp: 6, dur: 5.1, delay: -1.6, tone: "#e8dcc0" },
  { text: "Everything 99¢", left: 48, drop: 20, tilt: -2, amp: 3.5, dur: 4.3, delay: -0.9, tone: "#efe7d4" },
  { text: "Built on stream", left: 69, drop: 40, tilt: 3, amp: 5.5, dur: 5.6, delay: -2.3, tone: "#e6dcc6" },
  { text: "Grab a crate", left: 88, drop: 30, tilt: -2, amp: 4.5, dur: 4.0, delay: -0.5, tone: "#eadfca" },
];

export function HangingPostcards() {
  return (
    <div className="postcard-rail relative mx-auto h-28 max-w-[1200px] px-4 md:h-32">
      {/* the taut horizontal string */}
      <div className="absolute left-4 right-4 top-0 h-px bg-gradient-to-r from-transparent via-[#caa977]/70 to-transparent" />

      {CARDS.map((c) => (
        <div
          key={c.text}
          className="absolute top-0"
          style={{ left: `${c.left}%`, transform: "translateX(-50%)" }}
        >
          {/* swinging group: string + pin + card, pivoting at the rail */}
          <div
            className="postcard flex flex-col items-center"
            style={
              {
                "--sway-a": `${c.tilt - c.amp}deg`,
                "--sway-b": `${c.tilt + c.amp}deg`,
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
