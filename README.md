<div align="center">

![The Wok — animated orbit of eight dishes](docs/wok-orbit.gif)

# 🥢 THE WOK
### 🔥 Fire. 💨 Steam. ✨ A little theatre.

A cinematic Asian kitchen and bar experience — from the first spark to the last plate.

![React](docs/badge-react.svg) ![TypeScript](docs/badge-typescript.svg) ![GSAP](docs/badge-gsap.svg)

![Tailwind](docs/badge-tailwind.svg) ![Express](docs/badge-express.svg) ![Zustand](docs/badge-zustand.svg)

**🎬 Cinematic intro · 🍽️ Interactive dining · 📖 Physical menu · 🍸 Cocktail discovery**

[Get started](#get-started) · [The experience](#the-experience) · [Project map](#project-map)

</div>

---

## The experience

![Animated colorful Fire, Steam, Flavour and Motion typography](docs/wok-motion.gif)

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

## 🧩 Architecture

```mermaid
flowchart LR
  A[React interface] --> B[Zustand state]
  A --> C[GSAP + CSS motion]
  A --> D[Express API]
  B --> E[Browser local storage]
  D --> F[Reservation JSON]
  D --> G[Demo checkout JSON]
  style A fill:#65051F,color:#FFFFFF,stroke:#FFC928
  style B fill:#42245D,color:#FFFFFF,stroke:#C084FC
  style C fill:#24462C,color:#FFFFFF,stroke:#88CE02
  style D fill:#153C54,color:#FFFFFF,stroke:#61DAFB
```

| Layer | Responsibility | Start reading |
| --- | --- | --- |
| 🎭 Presentation | Homepage sections, menu, gallery, and overlays | [Components](src/components) |
| 🎬 Choreography | Splash, platter stage, and homepage readiness | [App.tsx](src/App.tsx) |
| 🧠 State | Dishes, quantities, booking draft, and order history | [useWokStore.ts](src/store/useWokStore.ts) |
| 🧮 Rules | Geometry, pricing, availability, and checkout transitions | [wokLogic.ts](src/utils/wokLogic.ts) |
| 🔌 Server | Reservation and demo checkout endpoints | [server.ts](server.ts) |
| 🎨 Content | Menu entries, ingredient annotations, and imagery | [wokData.ts](src/data/wokData.ts) |

### 🎬 Opening choreography

| 🔥 Brand splash | 🍽️ Centered platter | 🏠 Homepage |
| --- | --- | --- |
| 3.5 seconds | About 2.4 seconds | Ready to explore |
| Wok emblem and wordmark | Eight orbiting dishes | Hero and navigation |
| Circular iris exit | Upright food artwork | Table, menu, and booking |

The platter stays centered as dishes rotate around its medallion. Its final scale and opacity transition reveal the main page directly. Background interaction and smooth scrolling wait until the introduction finishes.

### 🎨 Visual palette

| Color | Hex | Role |
| --- | --- | --- |
| 🟥 Burgundy | `#65051F` | Intro backdrop and restaurant identity |
| 🟨 Golden yellow | `#FFC928` | Actions, accents, and price highlights |
| 🟧 Flame orange | `#E34212` | Fire-station typography |
| 🤍 Warm cream | `#F5E7CD` | Platter surfaces and editorial contrast |
| 🟫 Espresso | `#1B0D0B` | Dark panels, shadows, and footer |

## 🔌 API at a glance

Run the Express server to use these local application endpoints.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/reservations/availability?date=YYYY-MM-DD` | Available seating slots |
| `GET` | `/api/reservations` | Read saved reservations |
| `POST` | `/api/reservations` | Validate and create a booking |
| `POST` | `/api/checkout-sessions` | Create a five-minute demo checkout session |
| `GET` | `/api/checkout-sessions/:id` | Read session status |
| `POST` | `/api/checkout-sessions/:id/pay` | Simulate payment confirmation |
| `POST` | `/api/checkout-sessions/:id/reject` | Reject a pending demo session |

## 🧪 Test coverage

The eight existing tests cover INR formatting, circular hero geometry, table placement, slot allocation, subtotal/GST calculations, checkout state transitions, drink headline selection, and reservation validation. They do not replace browser checks of animation or responsive layout.

## 🛠️ Make it your own

| Change | File |
| --- | --- |
| 🥟 Menu and prices | `src/data/wokData.ts` |
| ⏱️ Splash duration | `src/components/SplashScreen.tsx` |
| 🌀 Platter entrance | `src/components/PlatterIntro.tsx` |
| 🍽️ Table orbit | `src/components/SetYourOwnTable.tsx` |
| 💬 Text-loop speed | `.fire-steam-marquee` in `src/index.css` |
| 🎨 Theme colors | Root variables in `src/index.css` |

<details>
<summary>🧰 Troubleshooting local setup</summary>

- **npm peer dependency conflict:** use `npm install --legacy-peer-deps`.
- **Windows path contains `&`:** use the direct Node commands above instead of npm command wrappers.
- **Port 3000 is occupied:** stop the earlier server before starting another instance.
- **API requests fail in Vite preview:** run `server.ts` to serve the frontend and backend together.
- **Animations appear still:** check reduced-motion settings. The table also intentionally pauses during hover, focus, touch, and incoming dish flights.
- **Splash does not play:** remove `?autostart=1` from the URL. The QR payment view also bypasses it.

</details>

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

### Netlify checkout deployment

`netlify.toml` builds `dist` and deploys the checkout function in `netlify/functions/checkout.ts`. Deploy the repository through Netlify's build pipeline; uploading only `dist` does not deploy the API.

On Netlify, checkout sessions use a site-wide Netlify Blobs store with strong consistency so phone payment and desktop polling share the same state across function instances. Conditional writes prevent competing pay/reject actions from overwriting each other. The QR links to the deployment's own origin. This remains a demo payment flow.

The Netlify function handles `/api/checkout-sessions` and its session/status routes. Reservation APIs still require the Express server; the reservation details shown at checkout are a snapshot, not a confirmed new booking.

Validate both test suites with `node --import tsx --test src/utils/wokLogic.test.ts netlify/lib/checkout.test.ts`.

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

![Colorful animated closing strip](docs/wok-motion.gif)

**🥢 Eight dishes. 🍽️ One table. ✨ Your evening.**

[Explore the repository](https://github.com/Thuyavan28/voxlane-ai) · [Thuyavan28](https://github.com/Thuyavan28)

</div>
