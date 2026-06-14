/**
 * Deterministic fallback cover: the tool's initials on a colored crate panel.
 * The single permitted simple hand-rolled SVG (taste-skill 4.8).
 */
const PANELS = [
  { bg: "#3e2c20", fg: "#e8e0cf" },
  { bg: "#4d3727", fg: "#f2efe6" },
  { bg: "#20262b", fg: "#9db18a" },
  { bg: "#5b3a26", fg: "#ec6b4b" },
  { bg: "#33251a", fg: "#d9cfb8" },
];

function initials(title: string): string {
  const words = title.replace(/[^a-zA-Z0-9 ]/g, "").trim().split(/\s+/);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function pick(seed: string): (typeof PANELS)[number] {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return PANELS[h % PANELS.length];
}

export function Monogram({
  title,
  seed,
  className,
}: {
  title: string;
  seed: string;
  className?: string;
}) {
  const { bg, fg } = pick(seed);
  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label={title}
      className={className}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="400" height="300" fill={bg} />
      {/* plank seams */}
      {[60, 120, 180, 240, 300, 360].map((x) => (
        <line
          key={x}
          x1={x}
          y1="0"
          x2={x}
          y2="300"
          stroke="rgba(0,0,0,0.25)"
          strokeWidth="1"
        />
      ))}
      <rect
        x="10"
        y="10"
        width="380"
        height="280"
        fill="none"
        stroke="rgba(0,0,0,0.35)"
        strokeWidth="6"
      />
      <text
        x="200"
        y="160"
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="var(--font-display), sans-serif"
        fontSize="120"
        fontWeight="800"
        fill={fg}
      >
        {initials(title)}
      </text>
    </svg>
  );
}
