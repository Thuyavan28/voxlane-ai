# THE WOK — Cinematic Asian Kitchen & Bar

A full-stack React + TypeScript + GSAP + Express recreation of **THE WOK** restaurant experience.

## Quick Start

```bash
# Install dependencies
npm install

# Run unit tests for circular geometry, virtual table slot allocation, pricing, and reservation validation
npx --yes tsx --test src/utils/wokLogic.test.ts

# Start full-stack Express + Vite server on port 3000
npm run dev

# Build for production
npm run build
```

## Implemented Sections & Features

1. **Cinematic Splash Screen (`src/components/SplashScreen.tsx`)**:
   - A 3.5-second intro appears on every normal page load and reload: espresso background (`#1B0D0B`), radial warm illumination, floating embers, SVG wok stroke animation, flame ignition, and `THE WOK` wordmark reveal. The iris transition runs from 2.9–3.5 seconds before the homepage entrance begins, with a 4-second fail-safe. Reduced-motion mode shows the static logo for the same 3.5 seconds. Explicit `?autostart=1` test URLs and the separate QR payment view bypass the splash.
2. **Compact Integrated Header (`src/components/Header.tsx`)**:
   - Left brand wordmark, centered single-line navigation links with active gold indicator, and right golden-yellow pill `Book a Table` CTA, plus mobile navigation drawer.
3. **Circular Food Hero (`src/components/CircularHero.tsx`)**:
   - Large circular cream platter (`#F5E7CD`) on the right 64% of the desktop viewport with dishes rotating along a true trigonometric circular path (`x = centerX + radius * Math.cos(angle)`, `y = centerY + radius * Math.sin(angle)`).
   - Featured dishes: **Truffle Xiao Long Bao**, **Red Oil Wontons**, and **Kung Pao Prawns** with white + golden-yellow condensed `Anton` headings, staggered ingredient annotations, and dynamic background color interpolation (`#A50036` → `#7D1128` → `#65051F`).
4. **Animated Marquee Strips (`src/components/MarqueeStrip.tsx`)**:
   - Narrow burgundy and espresso marquee strips with seamless continuous movement and `prefers-reduced-motion` support.
5. **Set Your Own Table (`src/components/SetYourOwnTable.tsx`)**:
   - Interactive virtual circular wooden/travertine dining table with 7 non-overlapping radial placement slots, category filters (`All`, `Dim Sum`, `From the Wok`, `Roast`, `Sides`), quantity steppers, contact shadows, and instant receipt calculation.
   - Plates orbit around the table while dish artwork, prices, quantities, and remove controls stay upright and usable; reduced-motion mode keeps the plates still.
6. **Cinematic Featured Food Showcase (`src/components/CinematicFoodSection.tsx`)**:
   - High-contrast wok fire cooking banner with live canvas flame sparks and steam plumes, bold editorial headline, and 4 overlapping cream food cards.
7. **Dining at The WOK Gallery (`src/components/DiningGallery.tsx`)**:
   - Expandable horizontal photographic accordion on desktop (`flex: 4.6` active vs `1` compressed) and vertical tap-to-expand accordion on mobile.
8. **Interactive Physical Menu Book (`src/components/MenuBookSection.tsx`)**:
   - Closed embossed burgundy leather book with gold foil crest that opens in 3D CSS perspective (`perspective: 2000px`) into a two-page cream paper spread across 5 chapters (`From the Wok`, `Dim Sum`, `Roast`, `Bar & Tea`, `Signature Dishes`).
9. **Book a Table (`src/components/BookATableSection.tsx` & `server.ts`)**:
   - React Hook Form + Zod validated reservation interface backed by `/api/reservations` with real slot capacity tracking, duplicate booking prevention, and verified booking confirmation codes.
10. **Horizontal Drinks Experience (`src/components/HorizontalDrinksSection.tsx`)**:
    - Oversized changing `Archivo Black` burgundy statements (`SERIOUSLY DELICIOUS.`, `DANGEROUSLY DELICIOUS.`, `MUCH TOO DELICIOUS.`, `WILDLY DELICIOUS.`) paired with 8 numbered cocktail cards (`01 Sichuan Rita` – `08 Champagne Rain`) with alternating rotations.
11. **Promotional Banner & Every Night Has a Mood (`src/components/PromotionalAndEventsSection.tsx`)**:
    - Dim Sum Brunch Feast promotional artwork (landscape on desktop, vertical stack on mobile) and 6 horizontal lifestyle event cards.
12. **Fire & Steam Comparison (`src/components/FireAndSteamSection.tsx`)**:
    - Interactive split-screen culinary comparison contrasting `FIRE` (900°F wok sear) and `STEAM` (100°C bamboo baskets) with pointer, touch, and keyboard slider control.
   - The oversized text above and below the comparison loops seamlessly and continuously, independent of scrolling, with static text in reduced-motion mode.
13. **Editorial Burgundy Footer (`src/components/Footer.tsx`)**:
    - `"LET'S RAISE A GLASS TOGETHER"` closing statement, contact info, service hours, and links.

## Documented Differences from Reference Recording

- External social media framing (creator watermark, device mockups, and social outro) from the screen recording was intentionally excluded per requirements.
- High-resolution custom culinary photography (`dish_xiao_long_bao`, `dish_red_oil_wontons`, `dish_kung_pao_prawns`, `wok_fire_cooking_banner`, `restaurant_interior_ambiance`, `cocktail_sichuan_rita`) was generated to match the top-down plating and moody chiaroscuro lighting of the reference.
# voxlane-ai
