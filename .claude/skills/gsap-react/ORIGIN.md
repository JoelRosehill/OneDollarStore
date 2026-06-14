# gsap-react — origin & notes

- **Source:** https://github.com/greensock/gsap-skills (skill path: `skills/gsap-react/SKILL.md`)
- **Installed:** 2026-06-14
- **License:** MIT (Copyright (c) 2026 GreenSock)
- **Skill name (frontmatter):** `gsap-react`
- **Invoke with:** `/gsap-react`

## What it does
Official GSAP guidance for React/Next.js: the `useGSAP()` hook, refs as targets,
`gsap.context()` + `ctx.revert()` cleanup, contextSafe callbacks, and SSR safety
(never run GSAP during server render).

## Used in this project for
Correct setup/cleanup of all GSAP animations in client components. Installed
alongside [[gsap-scrolltrigger]] because every scroll animation here is built in
React. The repo also has other GSAP skills (core, timeline, plugins,
performance, utils, frameworks) not installed; pull them the same way if needed.

## Updating
Re-copy `skills/gsap-react/SKILL.md` from the source repo into
`.claude/skills/gsap-react/SKILL.md`.
