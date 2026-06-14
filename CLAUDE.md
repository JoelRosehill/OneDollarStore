# OneDollarStore

The One Dollar Store: a wooden-shack themed digital storefront selling small
useful tools for 99 cents each. Single Next.js 16 app (App Router, TS, Tailwind
v4) with storefront + role-gated admin, Drizzle/SQLite, custom session auth, and
local file storage. See `README.md` for setup and architecture.

Common commands: `npm run dev`, `npm run build`, `npm run db:migrate`,
`npm run db:seed`. Payments go through the `PaymentProvider` seam
(`lib/payments/`) with a mock provider; real Stripe is a later drop-in.

## Installed skills

- **taste-skill** (`/design-taste-frontend`) — anti-slop frontend skill for
  landing pages, portfolios, and redesigns. Lives at
  `.claude/skills/taste-skill/`. Source & notes:
  `.claude/skills/taste-skill/ORIGIN.md`
  (from https://github.com/Leonxlnx/taste-skill, MIT).
  Use it whenever building or redesigning marketing pages, portfolios, or
  landing pages for this project.
- **emil-design-eng** (`/emil-design-eng`) — Emil Kowalski's design-engineering
  philosophy on UI polish, component design, animation decisions, and the
  invisible details that make software feel great. Lives at
  `.claude/skills/emil-design-eng/`. Source & notes:
  `.claude/skills/emil-design-eng/ORIGIN.md`
  (from https://github.com/emilkowalski/skill).
  Use it for craft, motion, and interaction-quality guidance.
- **gsap-scrolltrigger** (`/gsap-scrolltrigger`) and **gsap-react**
  (`/gsap-react`) — official GreenSock skills for scroll-driven animation and
  React/Next.js setup + cleanup. Live at `.claude/skills/gsap-scrolltrigger/`
  and `.claude/skills/gsap-react/`. Source & notes in each `ORIGIN.md`
  (from https://github.com/greensock/gsap-skills, MIT).
  Use them for any GSAP/ScrollTrigger work. The storefront animations
  (`components/HangingPostcards.tsx`, `ScrollReveal.tsx`, `Parallax.tsx`) follow
  these.

## Animation conventions

GSAP owns scroll/physics motion; do not mix GSAP and Motion on the same element
tree (taste-skill rule). All GSAP runs client-side via `useGSAP()` and is gated
behind `gsap.matchMedia("(prefers-reduced-motion: no-preference)")` so reduced
motion degrades to static. Register plugins once in the component that uses them.
