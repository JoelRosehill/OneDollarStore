import type { Category } from "@/lib/db/schema";

export interface SeedTool {
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: Category;
  tags: string[];
}

/**
 * Starter catalog. Concrete, specifically-named tools (no placeholder slop).
 * The owner adds one new tool per day on top of these via the admin panel.
 */
export const STARTER_CATALOG: SeedTool[] = [
  // For Programmers
  {
    slug: "gitignore-forge",
    title: "gitignore Forge",
    summary: "Paste your stack, get a tuned .gitignore plus a pre-commit config.",
    description:
      "Tell it which languages and tools your project uses and it stitches together a clean, de-duplicated .gitignore from battle-tested rules, then drops in a matching pre-commit config. No more copy-pasting half-right ignore files from old projects.",
    category: "programming",
    tags: ["git", "cli", "setup"],
  },
  {
    slug: "regex-bench",
    title: "Regex Bench",
    summary: "Offline regex tester with a library of named, commented patterns.",
    description:
      "A local regex workbench that runs entirely offline. Test patterns against sample text with live match highlighting, and pull from a built-in library of common patterns (emails, dates, slugs, IPs) that are named and commented so you actually understand them.",
    category: "programming",
    tags: ["regex", "cli", "reference"],
  },
  {
    slug: "json-janitor",
    title: "JSON Janitor",
    summary: "Sort, dedupe, flatten, and diff messy JSON from the command line.",
    description:
      "Point it at a JSON file or pipe data in, and it sorts keys, removes duplicates, flattens nested structures, and diffs two payloads with readable output. Built for cleaning up API responses and config files without opening a heavyweight editor.",
    category: "programming",
    tags: ["json", "cli", "data"],
  },
  {
    slug: "port-sweeper",
    title: "Port Sweeper",
    summary: "Find and kill whatever is squatting on a local port, on any OS.",
    description:
      "That 'port already in use' error, solved in one command. Port Sweeper finds the process holding a port, shows you what it is, and lets you free it. Works the same on macOS, Linux, and Windows so you stop memorizing three different commands.",
    category: "programming",
    tags: ["devtools", "cli", "network"],
  },
  {
    slug: "env-doctor",
    title: "Env Doctor",
    summary: "Scan a project for missing or leaking .env values before you ship.",
    description:
      "Compares your .env against .env.example, flags variables that are missing, empty, or look like real secrets accidentally committed, and warns when a secret-shaped value is about to be tracked by git. A 10-second health check before every deploy.",
    category: "programming",
    tags: ["security", "cli", "config"],
  },
  {
    slug: "cron-whisperer",
    title: "Cron Whisperer",
    summary: "Type plain English, get the cron expression and the next run times.",
    description:
      'Write "every weekday at 6pm" and get back the exact cron expression plus a preview of the next five times it will fire. It also reads an existing cron line back to you in plain language so you can sanity-check what a server is actually doing.',
    category: "programming",
    tags: ["cron", "cli", "scheduling"],
  },

  // For Designers
  {
    slug: "palette-smith",
    title: "Palette Smith",
    summary: "Pull a balanced palette from any image and export to CSS or tokens.",
    description:
      "Drop in a photo or screenshot and Palette Smith extracts a balanced set of colors, fixes muddy contrast, and exports straight to CSS variables, Tailwind config, or design tokens. Stop eyedropping one swatch at a time.",
    category: "design",
    tags: ["color", "export", "tokens"],
  },
  {
    slug: "contrast-cop",
    title: "Contrast Cop",
    summary: "Batch-check a whole palette for WCAG AA and AAA pass or fail.",
    description:
      "Feed it your color pairs and it grades every combination against WCAG AA and AAA for both normal and large text, then suggests the smallest tweak to pass. Catch accessibility problems while you are still in design, not in a late audit.",
    category: "design",
    tags: ["accessibility", "color", "wcag"],
  },
  {
    slug: "favicon-foundry",
    title: "Favicon Foundry",
    summary: "Turn one source image into the full favicon and app-icon set.",
    description:
      "One square image in, a complete icon set out: every favicon size, Apple touch icons, Android maskable icons, and a ready web manifest. No more hunting for that one online generator that adds a watermark.",
    category: "design",
    tags: ["icons", "favicon", "export"],
  },
  {
    slug: "type-scale-carpenter",
    title: "Type Scale Carpenter",
    summary: "Generate a modular type scale with ready-to-paste CSS variables.",
    description:
      "Pick a base size and a ratio and it builds a full modular type scale with line heights that actually work, then hands you CSS custom properties and a Tailwind snippet. Consistent typography without the spreadsheet math.",
    category: "design",
    tags: ["typography", "css", "scale"],
  },
  {
    slug: "mockup-crate",
    title: "Mockup Crate",
    summary: "Drop a screenshot, get clean device and browser-framed mockups.",
    description:
      "Wrap any screenshot in a tidy browser chrome or device frame with a subtle shadow and a backdrop, ready for a landing page or a social post. Local and fast, with no upload to some random web tool.",
    category: "design",
    tags: ["mockup", "presentation", "images"],
  },

  // For Everyday Users
  {
    slug: "bulk-renamer",
    title: "Bulk Renamer",
    summary: "Rule-based batch file renaming with a live preview before you commit.",
    description:
      "Rename hundreds of files at once with find-and-replace, numbering, case changes, and date stamps. A live preview shows exactly what each file becomes before anything is touched, with a one-click undo if you change your mind.",
    category: "everyday",
    tags: ["files", "utility", "batch"],
  },
  {
    slug: "pdf-toolbelt",
    title: "PDF Toolbelt",
    summary: "Merge, split, compress, and reorder PDFs entirely on your machine.",
    description:
      "All the everyday PDF chores in one place: combine files, pull out pages, shrink a bloated scan, and drag pages into a new order. Everything runs locally, so sensitive documents never leave your computer.",
    category: "everyday",
    tags: ["pdf", "privacy", "files"],
  },
  {
    slug: "screenshot-tidy",
    title: "Screenshot Tidy",
    summary: "Auto-sort and rename the screenshot pile cluttering your desktop.",
    description:
      "Watches your screenshot folder and quietly files each new capture into dated folders with sensible names. Reclaim your desktop and actually find that screenshot from last Tuesday again.",
    category: "everyday",
    tags: ["screenshots", "organization", "automation"],
  },
  {
    slug: "clipboard-ledger",
    title: "Clipboard Ledger",
    summary: "A lightweight clipboard history you fully control and can clear.",
    description:
      "Keeps the last things you copied so you can paste something from three copies ago, with a quick search and a panic button to wipe everything. Stays local, stores nothing in the cloud, and pins the snippets you reuse.",
    category: "everyday",
    tags: ["clipboard", "productivity", "privacy"],
  },
  {
    slug: "unit-bazaar",
    title: "Unit Bazaar",
    summary: "A fast everyday converter for cooking, travel, and screen units.",
    description:
      "The conversions normal life actually needs: cups to grams, miles to kilometers, inches to centimeters, and pixels to rem. It works offline and remembers your recent conversions so the next one is one keystroke away.",
    category: "everyday",
    tags: ["converter", "utility", "offline"],
  },
];
