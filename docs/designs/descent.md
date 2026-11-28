# Motion-first portfolio rebuild

* **Author:** vbs-0
* **Date:** 2026-11-28

## Overview

This replaces the public portfolio at vbs-0.github.io with one page. It opens on a loader whose
pieces become the hero with no cut, then six scenes, one per area of the owner's stack: interface,
protocols, services, models, system, and ops. Each scene carries real project evidence from the
repository's typed content: repository links, measured numbers and live demos. Built with Vite and
three.js, with live Remotion project showcases and ASCII-decode reveals. Motion runs only where the
visitor is looking. The targets are 30+ fps on a phone emulated at 390x844 with the processor slowed
4x, 60 fps on desktop, readable content within 2.5 s, no main-thread task over 200 ms after first
paint, and at most 150 KB of compressed JavaScript before the first screen. It must meet WCAG 2.2 AA,
work without WebGL and without JavaScript, honour reduced motion, self-host its fonts and make no
third-party runtime requests.

The owner's words: "modern and some new animated UI that I never used or seen or some advanced UI";
"so much animations on every place with proper professionalism"; "they must understand that I am on
to something that is everything which touches every possible concepts on it". He has already rejected
nine builds: the phone-settings ROM hero, the service-manual drawing, the dark glass stack, the
day-to-night film cut, the 3D graph map, the dust-shader Studio, three colour variants (Pop, Tide,
Kiln) and a Vite "In Motion" build (Flow, Tide, Kiln). The stated reasons were that they were static,
phone-centric, graph-like, or the same layout in new colours.

## Analysis

Reviewers, each in a fresh context: `egm-design`, `egm-codebase-details`, `egm-zoom-out`,
`egm-comprehension`, `egm-implementation-readiness`, `egm-structural`, `egm-inventive-catalyst`.
Findings below are deduplicated across them; severity is the highest any reviewer gave.

| Reviewer lens | Status |
| --- | --- |
| `egm-design` | completed (fresh context) |
| `egm-codebase-details` | completed (fresh context) |
| `egm-zoom-out` | completed (fresh context) |
| `egm-comprehension` | completed (fresh context) |
| `egm-implementation-readiness` | completed (fresh context) |
| `egm-structural` | completed (fresh context) |
| `egm-inventive-catalyst` | completed (fresh context) |

### The page is a shell, not a page (Blocker)

The concept assigns every section to a stack layer and gives no position to the hero's content
(name, role, one claim, contact and résumé), the record (employer, roles, education, certification,
hackathons from `src/content/experience.ts`), the full 18-project index, or the contact block. Those
are exactly what PRODUCT.md says a recruiter comes for. A recruiter reading the concept as written
cannot say what the page tells them after the first screen, and after 30 seconds sees at most two
category names. The page needs a stated skeleton: Hero, six scenes, Record, Work index, Contact.

### Live Remotion conflicts with three standing rules (Blocker)

A live `@remotion/player` needs React in the page. `PRODUCT.md` line 11 states "No UI framework runs
in the browser". React, the Player and react-three-fiber together are roughly the size of the entire
first-screen budget, and a React page renders nothing without JavaScript. The Remotion license is
also unconfirmed. The fork is: live Player in one lazy-loaded scene, accepting React in the runtime
and rewriting the product rule; or Remotion renders at build time and the page plays the result,
which keeps the runtime empty but loses interactivity. Every other decision forks on this one.

### "Works without JavaScript" is unbuildable as a plain Vite app (Blocker)

`vite build` emits an empty mount shell. The requirement needs real HTML in the document. The
existing Astro build already satisfies it. The concept must name its prerender mechanism, and scenes
must be authored as HTML with JavaScript attaching motion.

### Six scenes is the same skeleton that has been rejected before (Blocker)

The six layers are a data structure that already drove three rejected layouts (the glass slab stack,
the film sequence, the graph). Six scenes of layer name plus projects plus links, each with a
different effect, is the same container re-skinned a fourth time. The reviewers' proposed
resolution is to make the evidence itself the moving object: one artefact travels through all six
scenes and changes medium at each boundary (text, then bytes on a wire, then rows, then tensors,
then kernel, then a deployed artefact). The six scenes then stop being six claims and become six
proofs of one claim: the whole stack, as one thing moving through it. Each scene's motion is forced
to mean something, because it must transform that artefact into the next medium. If the spine is not
adopted, the reviewers predict a tenth rejection regardless of how good the loader is.

### Order, placement and duplication (Major)

The concept's order (system first) puts the most niche content first and the most legible content
(interfaces) fourth. `src/content/layers.ts` orders surface to depth: interface, protocol, services,
models, system, ops. Interface-first matches the recruiter audience. Studease, PAM, Notepad and
QuantumLink each belong to two or three layers, so scenes need a rule: one canonical evidence card
per project in its primary layer, other layers name and link it. "Deployment" is not a content name;
the layer is called "Ops and tooling".

### Every budget is asserted, none is measurable yet (Major)

No reviewer could find a defined measurement. Missing: how fps is sampled (median rAF interval over
a fixed window while scrolling, under CDP CPU throttling at 4x on a 390x844 viewport), where it runs
(Playwright, gating CI or reporting), what "readable" means for the 2.5 s target (first heading
painted, not the loader finishing), which artefact the 150 KB budget counts (the entry chunk graph,
brotli, checked in CI), and how long tasks are observed (`PerformanceObserver('longtask')` after
first paint). Without those, the numbers are promises. With no analytics allowed, CI is the only
place they can be checked.

### Content support is uneven (Major)

Interface (318 backend tests, 1,004,038 generated rows, 97.99% accuracy, 24,741 B APK) and protocols
(15/15 crypto checks, ~46 KB APK, 11 commands, 0 libraries) are strong. System rests on one project
(Air: 112 init scripts, 1,557 vendor files, 4 repositories). Ops is thin: AI Bridge (7 tools) is the
only standalone project, and the deploy and rollback claims exist only as prose inside StudEase's
highlights. Seven of 18 projects have no measured number (`metrics: []`), and eight have no
screenshot, including ClipBridge, TermADB, Air and AI Bridge. Any scene design that assumes a number
and a picture per card fails silently.

### Nine live URLs and a load-bearing résumé path (Major)

`/pop/`, `/tide/`, `/kiln/`, `/studio/`, `/phone/`, `/manual/`, `/classic/`, `/film/`, `/graph/`,
`/editions/` and `/work/<id>/` exist today, and the owner has sent some of them with applications.
`/resume/Veerabhadra-Swami-Challagali-Resume.pdf` is linked from the résumé he sends out and must
keep its exact path. GitHub Pages has no server redirects, so old paths need static meta-refresh
stubs or deliberate 404s. This is a decision, not a build detail.

### Scope limits on ASCII decode (Major)

Decode must enhance text that is already in the DOM, never gate it: real text always present,
glyph layer `aria-hidden`, and no decode under reduced motion or without JavaScript. Its use is
limited to the hero and to measured metrics, not body copy, and it runs through the vanilla
`ascii-reveal/core` so it does not drag React in. Naive main-thread decoding over large text can
exceed the 200 ms long-task budget, so it must be chunked or canvas-drawn.

### Reuse instead of rebuild (Major)

`src/lib/three/engine.ts` already implements the visibility gating, on-demand rendering, pixel-ratio
clamp, context-loss fallback and the frame-budget degrade ladder the concept asks for.
`src/lib/motion/` holds reveal, sweep and transition primitives. `scripts/capture-posters.mjs`
produces the still images used without WebGL. `src/content` is plain TypeScript imported by both
builds. `vite.motion.config.ts`, `playwright.motion.config.ts`, `motion/` and `tests/motion/` already
provide a second Vite build with its own browser suite; a third scaffold would duplicate it. Dead:
`src/lib/three/phone/`, and the `part` / `partName` fields in `layers.ts`, which map layers to phone
components.

### Loader states and six WebGL contexts (Major)

The loader is DOM, CSS or canvas-2D only: WebGL cannot fit in the first-screen budget. Its pieces
must be the hero's own elements, moved by a shared-element transition, not a crossfade. Five states
need defining: first visit (play, skippable by any input, sessionStorage flag), repeat visit (no
loader), reduced motion (no loader), no JavaScript (hero renders statically, no loader at all), and
slow connection (the 2.5 s clock runs from navigation and a stalled loader must never hold content
hostage). Six separate three.js scenes would exhaust mobile WebGL contexts; use one shared renderer
with per-scene mount and disposal, and keep at most one or two scenes live.

### Licences and one open opportunity (Nit)

Remotion and Pin UI licences are unconfirmed and must be read before either is installed.
ascii-reveal is MIT (npm `ascii-reveal@0.3.0`). The reviewers' strongest single idea to keep: the
decode applies to measured numbers, so the effect is the evidence, resolving the "novel effect" and
"readable in 2.5 s" conflict by making them the same thing.

## Goals vs. Non-Goals

* **In-Scope Goals:**
  - One motion-first page at `/`, replacing the current default.
  - A DOM-only loader whose pieces become the hero.
  - Six stack-area scenes with real evidence, ordered interface-first, unified by one travelling
    artefact.
  - A Record section (experience, education, certification, hackathons).
  - A full Work index covering all 18 projects.
  - Contact and résumé reachable from the hero and the end of the page.
  - Preserved résumé path, and a stated fate for the nine edition URLs.
  - Measurable budgets enforced in CI, with desktop and mobile verification.
* **Out-of-Scope Non-Goals:**
  - Video files as the deliverable.
  - Deleting old URLs without a redirect plan.
  - ASCII decode on body copy.
  - A UI framework before the Remotion fork is decided.
  - New public facts, private code or employer material.
  - Analytics or third-party runtime requests.

## Alternatives Weighed

- **Live Remotion Player in the runtime:** rejected by the design, codebase and implementation
  reviewers because it breaks the no-framework rule, the first-screen budget and the no-JavaScript
  path. Remains an owner decision.
- **Remotion rendered to video at build time:** cheaper, but the owner said "dont make videos make
  website". Not adopted.
- **Plain Vite SPA:** rejected: empty HTML without JavaScript.
- **Six equal scenes with six unrelated effects:** rejected: the same re-skinned skeleton as earlier
  builds.
- **ASCII decode on paragraphs and headings:** rejected: gates reading and risks the long-task
  budget.
- **Deleting the nine edition URLs:** rejected by reviewers as a product decision made by accident.
- **Using the phone-part layer fields as scene structure:** rejected: the phone concept is dead.
- **A three.js loader:** rejected: WebGL cannot fit the first-screen budget.
- **Scene order starting with the Android system:** rejected: least legible content first.

## Key Decisions & Staging for Next Steps

Decisions taken on 2026-11-28 (the owner delegated them: "do as u like, dont ask me any questions"):

1. **Remotion:** dropped from the runtime. The project showcases borrow its model instead: every
   frame is computed from a timeline position, and the visitor can scrub that position. No React, no
   video files.
2. **Old URLs:** each old address (`/pop/`, `/tide/`, `/kiln/`, `/studio/`, `/phone/`, `/manual/`,
   `/classic/`, `/film/`, `/graph/`, `/editions/`, `/work/<id>/`) becomes a static redirect page into
   the new site. The résumé PDF keeps its exact path.
3. **Spine:** one particle swarm is the artefact. It descends the stack and changes form at each
   layer: an interface, a wire, a ledger, a model, a chip, then a container that the deploy lifts back
   to the surface. The page background darkens with depth and lightens again after the deploy.

Decisions resolved by review:

- Skeleton: Hero, six scenes, Record, Work index, Contact.
- Scene order: interface, protocol, services, models, system, ops, matching `layers.ts`.
- One canonical evidence card per project, in its primary layer.
- ASCII decode limited to the hero and measured metrics, over real text, vanilla core only.
- Reuse the existing engine, motion primitives, poster pipeline, content types and Vite/Playwright
  harness.
- Loader is DOM/2D only, with the five states defined.
- Budgets get a harness before implementation: throttled Playwright frame timing, long-task
  observer, and a CI bundle-size check.

Staging:

1. Close the three open decisions (no code).
2. Milestone 1, showable in a day: the HTML-first skeleton with the hero, all six sections carrying
   real content, the DOM loader assembling into the hero, and the measured first-load bundle.
3. One scene end to end (interface, StudEase) with its motion signature, still fallback,
   visibility gating and throttled frame measurement: this becomes the quality bar.
4. The remaining five scenes on the shared skeleton.
5. Remotion showcase last, because it is the most cuttable piece.
6. Verification: Playwright on desktop and phone with axe, throttled fps run, no-JavaScript,
   no-WebGL and reduced-motion walks, long-task assertion, bundle budget.
7. Pull request left unmerged; merge is the owner's call because `main` deploys.
