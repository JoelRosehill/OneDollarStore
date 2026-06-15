import { z } from "zod";

/**
 * Pixel-art tool icon. Stored as JSON in products.iconData and rendered by
 * components/PixelIcon.tsx. The admin pastes JSON an AI produces from the prompt
 * built by buildIconPrompt().
 */
export const ICON_SIZE = 16;
const MIN_SIZE = 8;
const MAX_SIZE = 24;
const MAX_PALETTE = 24;

const hex = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Colors must be #RGB or #RRGGBB");
const color = z.union([z.literal("transparent"), hex]);

export const iconSchema = z
  .object({
    size: z.number().int().min(MIN_SIZE).max(MAX_SIZE),
    background: color,
    palette: z.array(color).min(1).max(MAX_PALETTE),
    pixels: z
      .array(z.array(z.number().int().min(0)))
      .min(MIN_SIZE)
      .max(MAX_SIZE),
  })
  .superRefine((val, ctx) => {
    if (val.pixels.length !== val.size) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `pixels must have ${val.size} rows, got ${val.pixels.length}`,
      });
      return;
    }
    for (let r = 0; r < val.pixels.length; r++) {
      const row = val.pixels[r];
      if (row.length !== val.size) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `row ${r} must have ${val.size} values, got ${row.length}`,
        });
        return;
      }
      for (const cell of row) {
        if (cell >= val.palette.length) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `pixel index ${cell} is out of palette range (0..${val.palette.length - 1})`,
          });
          return;
        }
      }
    }
  });

export type IconData = z.infer<typeof iconSchema>;

export interface IconParseResult {
  ok: boolean;
  icon?: IconData;
  error?: string;
}

/** Validate a raw JSON string. Used by the admin action and the live preview. */
export function validateIconJson(raw: string): IconParseResult {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, error: "Empty" };
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: "That is not valid JSON" };
  }
  const result = iconSchema.safeParse(parsed);
  if (!result.success) {
    return {
      ok: false,
      error: result.error.issues[0]?.message ?? "Invalid icon data",
    };
  }
  return { ok: true, icon: result.data };
}

/** Parse stored icon JSON for rendering; returns null if missing or invalid. */
export function parseIcon(raw: string | null | undefined): IconData | null {
  if (!raw) return null;
  const result = validateIconJson(raw);
  return result.ok ? (result.icon ?? null) : null;
}

/** The prompt the admin copies into an AI to generate icon JSON. */
export function buildIconPrompt(title: string, summary: string): string {
  const name = title.trim() || "this tool";
  const desc = summary.trim() || "a small useful software tool";
  return `You are an expert pixel-art icon artist. Design a polished ${ICON_SIZE}x${ICON_SIZE} app icon for a tool called "${name}". What it does: ${desc}

Return ONLY strict, minified JSON (no markdown, no code fences, no commentary) in EXACTLY this shape:
{"size":${ICON_SIZE},"background":"#RRGGBB","palette":["transparent","#RRGGBB","#RRGGBB"],"pixels":[[...],[...]]}

Hard rules (must follow exactly):
- "size" must be ${ICON_SIZE}.
- "palette": index 0 MUST be the string "transparent"; every other entry is a "#RRGGBB" hex color. Use 5 to 10 colors total.
- "pixels": exactly ${ICON_SIZE} rows, each row exactly ${ICON_SIZE} integers, each an index into "palette" (0 = empty).
- "background": one solid "#RRGGBB" behind the art.

Make it look GOOD, not flat:
- Draw one bold, instantly recognizable object that represents the tool. Fill most of the canvas: the subject should span roughly 12x12, centered, with only a 1-2 pixel transparent margin. No tiny lonely shapes.
- Give the subject a 1px DARK OUTLINE (a near-black or deep-shade color from the palette) all the way around so it reads crisply against the background.
- SHADE with at least 2-3 tones of the main color: lighter tones on the top-left (light source) and darker tones on the bottom-right. Add a small highlight and a small shadow. This volume is what makes it look cool instead of flat.
- Keep shapes chunky: avoid 1px isolated specks, thin single-pixel lines, and any lettering or text. Solid, readable forms only.
- Color: warm, cohesive palette fitting a cozy wooden general-store theme (warm woods, cream, deep teal/green, mustard). Use the brand accent vermilion #e0512f for one focal element. Pick a "background" that contrasts strongly with the subject (a deep tone usually works best).

Output only the JSON object, nothing else.`;
}
