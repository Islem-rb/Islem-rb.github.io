# Harbour: portfolio redesign

Approved by Islem on 2026-12-23, from three clickable mockups (A harbour, B canary, C portrait).

**Why.** The previous site hid the projects behind a map and a chat. A recruiter should see the work in seconds, and an engineer should be able to try something real.

**What.**
- Home: a 3D container ship. Every container is a project; picking one opens it. Below it, an ordinary fast page: experience, tools, CV, contact.
- GitOps EKS page: a canary release anyone can break, in the same harbour. Version 2 containers replace version 1; if errors pass 5% twice, the crane takes them back. The rules (20/60/100%, 5% limit, two failed checks) are those of the real project. It is labelled as a simulation, beside the measured results.
- A page per project: what it is, demo, architecture, what I built, what I learned.
- Projects page: one large project, then a grid with a filter; one colour (chosen 2026-12-23 over a coloured list). Container colours stay on the ship.
- Motion, each once: the ship leaves on scroll, container doors open covers, a cover grows into its page, a commit lights the architecture, figures count up, headings rise. Off for reduced motion.
- English and French, day and night, one short crane intro.
- Light version: a still picture replaces the 3D when WebGL is missing or slow. Everything still works.

**Not included.** Chat, map, sound, 3D character. The "services" page draft stays on its own branch.

**Approaches considered.** A alone (memorable, but does not prove DevOps skill); B alone (proves it, but a loud page); A+B in one world (chosen).

**Kept.** Next.js static export, GitHub Pages, every existing URL, all project content and figures.

## Second round (2026-12-23)

- The mark beside the name is a small container ship. It links home, and its containers hop on hover.
- "From my keyboard to production" (`voyage-scene.ts`): a pinned 3D scene on the home page. Scrolling moves a container through five stops: code, build, scan, canary, watch. Without WebGL or with reduced motion it is a picture and a list; the picture comes from `?3d=poster`.
- The harbour can be turned by dragging, and has gulls and smoke.
