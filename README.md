# One portfolio, multiple editions

Veerabhadra Swami Challagali's portfolio, built from one content source with three.js.
Pick a version per application; each is a complete page at its own address.

| Address | Version | What it is |
|---|---|---|
| `/` | the default | Whatever `defaultVariant` in `site.config.ts` names. Today: Studio. |
| `/editions/` | Motion editions | Compare the three new no-phone portfolios side by side. |
| `/pop/` | Pop | Bright sticker playground, a spin-button 3D knot and a shelf of live products. |
| `/tide/` | Tide | Blue field journal, a rippling 3D wave and an indexed set of project chapters. |
| `/kiln/` | Kiln | Terracotta workshop, shader fire, 3D embers and a keyboard-operated workbench. |
| `/studio/` | Studio | Kinetic type over a live dust shader, a loading counter, a work list that opens a bent, colour-split picture at the pointer, and six layers that stack as cards. No phone. |
| `/phone/` | About phone | A custom-ROM Settings screen where the device is the person. The 3D phone mirrors the page, comes apart under Hardware, and its display shows the open app. |
| `/manual/` | Service manual | A drawing sheet: an ink-line phone that takes itself apart as you scroll, a numbered parts list, and figure plates for the projects. |
| `/graph/` | System map | Every layer, project and tool as a node in one 3D chart, with a command palette (⌘K) and a panel of facts. |
| `/film/` | Film | A countdown opens on a mountain pass. Gold dust and red silk cut from daylight to moonlight, then into six software layers and a reel of measured projects. |
| `/work/<id>/` | — | One page per project in the Film world. |
| `/classic/` | Classic | Dark studio, a stack of six glass slabs (one per layer of the stack), a work list you can filter by layer, and a 3D contribution skyline. |

Live site: <https://vbs-0.github.io>.

## Which version to send

- Applying for a mobile, Android or full-stack role: `/phone/`. It shows range and playfulness.
- Applying somewhere that values rigour, systems or hardware: `/manual/`. It shows how you think.
- Comparing the new motion builds: `/editions/`. Each has its own URL and full project evidence, contact and resume.
- Applying for an AI/ML role at a company that likes the expected shape: `/classic/`, done properly.

To change what `/` shows, edit `defaultVariant` in `site.config.ts`. The other addresses do not change.

## Paper world (the site that deploys)

```sh
npm run paper:dev      # http://127.0.0.1:5173/
npm run paper:build    # static site in paper/dist/
npm run paper:preview  # http://127.0.0.1:4362/
npm run paper:test     # desktop and phone: content, contact routes, axe, no sideways scroll
```

`paper/` is a pop-up paper world built with the papercraft skill (github.com/xikhar/papercraft, MIT):
eight dioramas on one kolam-chalked road (workshop, PAM street, StudEase college, QuantumLink towers,
the tinkerer's yard, the eagle, milestones, the post office). The camera glides along the road as you
scroll, each place rises from flat on hinges when the camera arrives, and the text lives in deckled
paper panels that unfold from their crease. Its facts live in `paper/src/data.ts`; check them against
`src/content` when content changes.

The GitHub Pages workflow builds `paper/dist`. `motion/` (Descent) and the Astro editions remain in the
repository as alternates; they are not deployed.

## Descent (the new site, Vite)

```sh
npm run motion:dev       # http://127.0.0.1:4350/
npm run motion:build     # static site in dist-motion/, then the first-screen JS budget check
npm run motion:preview   # http://127.0.0.1:4351/
npm run motion:test      # desktop and phone Chrome: content, intro, swarm, no-JS, reduced motion, axe, redirects
npm run motion:perf      # phone profile with the CPU slowed 4x: frame median and long tasks
```

One page that follows the stack down and back up. A glyph loader condenses into the hero and
hands over to an ASCII decode of the name. One particle swarm (a single three.js draw call)
reshapes per layer: the `vbs` mark, interface panels, a twisted byte ribbon, a ledger, model
clusters, a stacked die, a container a crane lifts out, and the real contribution calendar.
The page darkens with depth and lightens again after the deploy.

Every fact comes from `src/content`; the page is static HTML built by `motion/template.ts`, so it
reads without JavaScript. Without WebGL, or with reduced motion, each layer shows still art drawn
from the same formations (`motion/fallback.ts`). **Pause motion** stops the swarm, marquee and
reels. Old addresses (`/phone/`, `/work/<id>/` and the rest) are redirect pages into the new site.
Add `?intro=on` to replay the opening and `?webgl=off` to see the still art.

## Run it

Node 22.23.4 or newer.

```sh
npm install
npm run dev          # http://127.0.0.1:4321
npm run build        # static site in dist/
npm run preview      # serve the build
```

## Check it

```sh
npm run check        # TypeScript and Astro, strict
npm test             # unit tests: content, colour contrast, GitHub parsing, search, edges, the phone model
npm run test:e2e     # browser tests against the build, desktop and phone, with axe
npm run verify       # check + unit tests + build
```

The browser tests use the installed Chrome (`channel: 'chrome'`); in CI they use Playwright's Chromium.
They run with software WebGL, and they check each version for console errors, sideways scrolling,
accessibility (axe, WCAG 2.1 and 2.2 AA), the WebGL-off fallback, and the no-JavaScript page, plus
each version's own interactions.

## The motion

On Pop, Tide and Kiln, the opening plays once per edition per browser session. Add `?intro=on` to
replay it, choose **Work** for a material cut, and use the scene button to spin, ripple or stoke.
**Pause motion** stops the scene and skips cuts; reduced-motion visitors get the still art by default.
With `?webgl=off` the scene button animates the original vector art instead. Workbench controls,
project evidence and the full portfolio remain available without WebGL or JavaScript.

On `/film/`, choose **Play first scene**. The ridge stays in place while the light changes
behind the passing standards. Choose **Title** in the bottom strip to play the return cut. Scrolling
works too; the page never locks the wheel or touch input for the cut. Reduced motion jumps directly
to the destination, and the same link works with JavaScript or WebGL off.

[Watch the local-build recording](docs/previews/film-cut.mp4) or inspect its
[desktop frames](docs/previews/film-cut-desktop.webp) and [phone frames](docs/previews/film-cut-phone.webp).
These are browser captures, not concept art or files loaded by the site.

Moving between builds plays a sweep: bands, blades and a flash cover the screen, the next build paints
already covered and the cover leaves. Changing theme floods the new colour out of the switch. Opening a
project morphs its icon into the header, and filtering the work moves the projects that stay.

All of it animates transform, opacity or a view transition, and all of it is off under reduced motion
(or About phone's animator scale set to 0). `DESIGN.md` has the detail; `src/lib/motion/` has the code.

## Change the content

Everything factual lives in `src/content/`:

| File | Holds |
|---|---|
| `profile.ts` | Name, role, thesis, about paragraphs, email, phone, links, the résumé path |
| `experience.ts` | Employer, roles, education, certification, hackathons |
| `layers.ts` | The six layers of the stack, each mapped to a phone part and to projects |
| `projects/*.ts` | One file per project: summary, highlights, measured numbers with sources, links, screenshots, limits |
| `projects.ts` | The order of projects and the three tiers (featured, machine learning, more) |

Rules the unit tests enforce: every project has a link and a layer; every featured project has a measured
number; every number that cites a source cites an `https://github.com/` URL; every image a project names
exists and is listed in `src/assets/projects/provenance.json`. Adding a project means adding its file,
its entry in `projects.ts`, and its place in a layer.

## Refresh the GitHub data

```sh
npm run sync:github   # public data only -> src/data/github.json
```

The build never calls the network. The snapshot is committed, so the site builds offline; the deploy
workflow refreshes it on every run and again every Monday. Set `GITHUB_TOKEN` to stay inside the API
rate limit (the workflow passes its own token).

## Refresh the screenshots

```sh
npm run sync:shots -- --check   # verify files against provenance.json, no network
npm run sync:shots              # download anything missing from the owner's public repositories
```

`src/assets/projects/provenance.json` records, for every image, the repository, the path, the fetch date
and a SHA-256. Images are never edited by hand.

## Refresh the still images of the 3D scenes

With `npm run dev` running:

```sh
npm run posters
```

This renders the fallback stills in `src/assets/posters/` from the development viewer at `/lab/`
(the lab is routed in development only). Re-run it after changing the phone model or its materials.

The Film's four illustrated plates are independent of the 3D posters. `npm run film:art` regenerates
them locally from the print inks and seeded drawing in `scripts/print-film-plates.mjs`. The supplied
movie is a motion reference, not a runtime asset.

## Deploy

`.github/workflows/deploy.yml` builds, checks, tests and deploys to GitHub Pages on every push to `main`.

One-time setting: in the repository, **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Design and decisions

- `PRODUCT.md`: who the site is for, what it must do, what is public and what is not.
- `docs/superpowers/specs/2026-11-27-portfolio-three-ways-design.md`: the design of all three versions.
- `docs/superpowers/plans/2026-11-27-portfolio-three-ways.md`: how it was built.
- `DESIGN.md`: the tokens, type, components and motion of each version, as built.

## Stack

Astro 7 (static output), TypeScript, three.js 0.187, Vitest, Playwright. Fonts are self-hosted variable
files (Roboto Flex, Archivo, Chivo Mono, Mona Sans, Monaspace Neon). No analytics, no third-party
requests at runtime, no server.
