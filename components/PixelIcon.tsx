import type { IconData } from "@/lib/icon";

/**
 * Renders a pixel-art icon: the wrapper fills its container with the icon's
 * background color and the sprite (transparent-background grid) is centered.
 * Pure markup, usable from both server and client components.
 */
export function PixelIcon({
  icon,
  className,
}: {
  icon: IconData;
  className?: string;
}) {
  const { size, background, palette, pixels } = icon;
  const rects: React.ReactNode[] = [];

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const idx = pixels[r]?.[c] ?? 0;
      if (idx <= 0) continue;
      const fill = palette[idx];
      if (!fill || fill === "transparent") continue;
      rects.push(
        <rect
          key={`${r}-${c}`}
          x={c}
          y={r}
          width={1.02}
          height={1.02}
          fill={fill}
        />,
      );
    }
  }

  return (
    <div
      className={className}
      style={{ backgroundColor: background }}
      role="img"
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        shapeRendering="crispEdges"
        style={{ display: "block" }}
      >
        {rects}
      </svg>
    </div>
  );
}
