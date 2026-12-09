<div align="center">

![The Wok — animated orbit of eight dishes](docs/wok-orbit.gif)

# THE WOK
### Fire. Steam. A little theatre.

A cinematic Asian kitchen and bar experience — from the first spark to the last plate.

**React 19 · TypeScript · GSAP · Tailwind CSS · Express**

[Get started](#get-started) · [The experience](#the-experience) · [Project map](#project-map)

</div>

---

## The experience

This repository, **voxlane-ai**, contains **THE WOK** restaurant application. Food, motion, and interaction share the stage: a short brand introduction opens into a rotating platter, then reveals an interactive restaurant homepage.

| Moment | What happens |
| --- | --- |
| **Light the fire** | A 3.5-second splash plays on every normal reload, with a 4-second fail-safe. |
| **Gather around** | Eight dishes orbit a centered platter for about 2.4 seconds, then transition directly into the homepage. |
| **Choose your signature** | Browse the circular hero's eight featured dishes and ingredient callouts. |
| **Set your table** | Add dishes to a rotating virtual table. Labels stay upright; quantities and totals update live. Rotation pauses for interaction and incoming dishes. |
| **Open the menu** | Explore a physical-style menu book with perspective page turns. |
| **Find your evening** | Browse the dining gallery, drinks, promotions, and events. |
| **Fire meets steam** | Drag the kitchen comparison slider while oversized text loops continuously in opposite directions. |
| **Make a reservation** | Submit validated bookings backed by an Express API with availability and duplicate checks. |

Reduced-motion preferences disable decorative rotation. The splash remains visible for its configured duration; the platter transition is skipped. Explicit `?autostart=1` test URLs bypass the introduction.

> QR checkout is a **demo payment flow**, not a real payment processor. Reservations and checkout sessions use local JSON files; production use needs appropriate authentication, durable storage, and a real payment integration.

## Get started

Use Node.js 24 and npm. Run commands from the repository root.

```bash
git clone https://github.com/Thuyavan28/voxlane-ai.git
cd voxlane-ai
npm install --legacy-peer-deps
node --import tsx server.ts
```

Open **http://localhost:3000**.

The existing Vite/esbuild dependency ranges require npm's legacy peer resolution. Direct Node commands also work when a Windows checkout path contains an ampersand.

### Verify and build

```bash
# TypeScript check
node node_modules/typescript/bin/tsc --noEmit

# Geometry, totals, checkout transitions, and reservation tests
node --import tsx --test src/utils/wokLogic.test.ts

# Production assets
node node_modules/vite/bin/vite.js build
```

To serve the production build, set `NODE_ENV=production` and run `node --import tsx server.ts`. Vite preview serves the frontend only; use the Express server for reservation and checkout APIs.

## Project map

```text
src/
  App.tsx                  Splash → platter → homepage orchestration
  components/              Restaurant sections and interactive UI
  data/wokData.ts           Dishes, drinks, imagery, and menu content
  store/useWokStore.ts      Cart, booking draft, and local persistence
  utils/wokLogic.ts         Geometry, prices, and validation
  utils/wokLogic.test.ts    Eight unit tests
public/assets/             Food photography, categories, and videos
server.ts                  Express APIs and Vite/static serving
vite.config.ts             Build configuration and asset copying
docs/                      Animated README banner and its generator
```

## Configuration and local data

`.env.example` documents optional environment placeholders. `APP_URL` configures the public URL returned by checkout endpoints. Never commit real credentials.

The server creates `.reservations-store.json` and `.checkout-sessions.json` locally. Both are ignored, together with `.env` files, dependencies, build output, and AI Studio working artifacts. Browser cart state persists in local storage.

## Motion notes

- GSAP handles the splash, platter choreography, dish transitions, and table orbit.
- Equal-width CSS marquee groups loop without a visible seam.
- Lenis smooth scrolling starts after the introduction finishes.
- The animated banner above is a bundled GIF, so it does not depend on a third-party animation service.

To regenerate the banner on Windows, install Python and Pillow, then run `python docs/generate_banner.py`. The generator uses Windows Arial fonts; update those paths on other platforms.

---

<div align="center">

**Eight dishes. One table. Your evening.**

</div>
