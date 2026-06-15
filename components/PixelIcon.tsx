import type { CSSProperties } from "react";
import type { IconData } from "@/lib/icon";

function normalizeHex(hex: string): string {
  let h = hex.replace("#", "");
  if (h.length === 3)
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  return h;
}

const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));

/** Lighten (amt > 0) or darken (amt < 0) a hex color. amt in -1..1. */
function shade(hex: string, amt: number): string {
  const h = normalizeHex(hex);
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const target = amt < 0 ? 0 : 255;
  const t = Math.abs(amt);
  const mix = (c: number) => clamp(c + (target - c) * t);
  return `#${[mix(r), mix(g), mix(b)]
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("")}`;
}

/**
 * Renders a pixel-art icon as a glossy app-tile: gradient background derived
 * from the icon's color, a top gloss, a soft drop-shadow on the sprite, and a
 * beveled inset ring. Pure markup, usable from server and client components.
 */
export function PixelIcon({
  icon,
  className,
}: {
  icon: IconData;
  className?: string;
}) {
  const { size, background, palette, pixels } = icon;
  const light = shade(background, 0.2);
  const dark = shade(background, -0.26);

  const rects: React.ReactNode[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const idx = pixels[r]?.[c] ?? 0;
      if (idx <= 0) continue;
      const fill = palette[idx];
      if (!fill || fill === "transparent") continue;
      rects.push(
        <rect key={`${r}-${c}`} x={c} y={r} width={1.02} height={1.02} fill={fill} />,
      );
    }
  }

  const layer: CSSProperties = { position: "absolute", inset: 0 };

  return (
    <div
      className={className}
      style={{ position: "relative", overflow: "hidden" }}
      role="img"
    >
      {/* gradient base */}
      <div
        style={{
          ...layer,
          background: `linear-gradient(155deg, ${light} 0%, ${background} 58%, ${dark} 100%)`,
        }}
      />
      {/* top gloss */}
      <div
        style={{
          ...layer,
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.18), rgba(255,255,255,0) 45%)",
        }}
      />
      {/* sprite, padded + centered, with a soft drop shadow */}
      <div style={{ position: "absolute", inset: "11%" }}>
        <svg
          viewBox={`0 0 ${size} ${size}`}
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          shapeRendering="crispEdges"
          style={{
            display: "block",
            overflow: "visible",
            filter: "drop-shadow(0 0.6px 0.4px rgba(0,0,0,0.5))",
          }}
        >
          {rects}
        </svg>
      </div>
      {/* bevel / vignette */}
      <div
        style={{
          ...layer,
          pointerEvents: "none",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.2), inset 0 0 0 1px rgba(0,0,0,0.28), inset 0 -12px 20px rgba(0,0,0,0.22)",
        }}
      />
    </div>
  );
}
