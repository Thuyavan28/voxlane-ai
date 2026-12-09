# THE WOK — 12-Pass Reference Analysis (`VID_20261208_075702_307.mp4`)

This document records the comprehensive 12-pass visual, structural, typographic, and motion analysis of the reference recording for **THE WOK**, excluding external demonstration chrome (Instagram watermarks, device presentation mockups, and social outro overlays).

---

## Pass 1: Overall Website Structure & Section Order

The website follows an intentional, high-impact editorial scroll narrative alternating between deep burgundy (`#A50036` / `#65051F`), warm cream (`#F5E7CD` / `#FFFCF7`), and dark espresso (`#1B0D0B`) surfaces:

1. **Cinematic Splash Screen**: Full-viewport espresso canvas (`#1B0D0B`) with SVG wok stroke draw, ember particles, flame ignition, and circular iris reveal into the hero.
2. **Compact Integrated Header**: Left wordmark/emblem (`THE WOK`), centered concise navigation links (`Menu`, `Set Table`, `Experience`, `Drinks`, `Events`), and right golden-yellow CTA (`Book a Table`).
3. **Circular Food Hero**: Left 35% editorial dish showcase (`TRUFFLE XIAO LONG BAO`, `RED OIL WONTONS`, `KUNG PAO PRAWNS`) with masked title reveal and ingredient callouts; right 65% oversized circular cream dining platter extending past the bottom-right viewport edge with dishes rotating along a true trigonometric circumference.
4. **Marquee Divider Strip 1**: Narrow deep-burgundy strip with continuous horizontal uppercase typography and star/flame separators.
5. **Set Your Own Table (Interactive Virtual Table Builder)**: 3-column desktop architecture — circular wooden/warm beige dining table on the left, dish selector and category tabs in the center, and live order receipt summary with total price calculation on the right.
6. **Cinematic Featured Food Banner & Overlapping Cards**: Full-bleed high-contrast wok fire cooking showcase with oversized editorial statement and 4 cream-paper featured dish cards overlapping the bottom edge.
7. **Dining at The WOK (Expandable Photographic Gallery)**: Horizontal row of full-height photographic panels where the active panel expands smoothly to reveal interior/culinary story copy while inactive panels compress into vertical slices (converting to a vertical accordion on mobile).
8. **Interactive Physical Menu Book**: Closed burgundy leather/cloth menu cover with gold foil `THE WOK` crest that opens via 3D CSS perspective into a two-page warm cream paper spread with food photography on the left page and itemized menu listings on the right page.
9. **Book a Table (Reservation Interface)**: Split burgundy section with atmospheric dining photography on the left and a structured reservation form (Guest Count, Date, Time Slot, Name, Phone, Special Request) on the right with server-backed slot availability.
10. **Horizontal Drinks Experience**: Cream paper canvas featuring oversized burgundy editorial statements (`SERIOUSLY DELICIOUS`, `DANGEROUSLY DELICIOUS`, `MUCH TOO DELICIOUS`, `WILDLY DELICIOUS`) paired with horizontally scrolling numbered cocktail cards (`01`–`08`) with slight alternating rotations.
11. **Promotional Banner (Dim Sum Brunch Feast)**: Rich burgundy landscape promotional banner (vertical portrait composition on mobile) highlighting weekend dim sum service with golden-yellow condensed typography and culinary plating.
12. **Every Night Has a Mood (Lifestyle & Events)**: Deep burgundy horizontal card track showcasing evening experiences (`Sunset Sessions`, `Date Night`, `DJ Night`, `Live Music`, `Group Dining`, `Weekend Experiences`) with cream footer bars and circular arrow triggers.
13. **Fire & Steam Interactive Split Comparison**: Full-width interactive split-screen culinary comparison contrasting `FIRE` (blazing wok sear) on the left with `STEAM` (delicate bamboo basket steam) on the right, controlled via a draggable central handle and clip-path mask.
14. **Editorial Burgundy Footer**: Closing statement (`LET'S RAISE A GLASS TOGETHER`), brand emblem, address, opening hours, navigation columns, and copyright bar.

---

## Pass 2: Splash Screen & Logo Animation

- **Background**: Deep espresso (`#1B0D0B`) with a subtle radial reddish-amber glow (`rgba(165, 0, 54, 0.24)`) centered behind the emblem.
- **Emblem Animation**:
  1. `0.0s – 0.7s`: Curved wok bowl and handle SVG paths animate via `stroke-dashoffset`.
  2. `0.5s – 1.2s`: Stylized flame tongues rise above the wok rim in warm gold (`#FFC928`) and crimson (`#C20A48`) accompanied by floating ember particles.
  3. `0.9s – 1.5s`: `THE WOK` condensed wordmark and subtitle reveal upward from a clipped baseline.
  4. The completed logo holds until `2.9s`; from `2.9s – 3.5s`, a circular clip-path closes toward the top-left brand wordmark, revealing the burgundy hero beneath. The homepage entrance starts after the splash completes.
- **Updated Reload Behavior & Testability**: The intro appears for 3.5 seconds on every normal load and reload, with a 4-second fail-safe independent of network loading. Reduced-motion mode shows a static logo for the same 3.5 seconds. Explicit `?autostart=1` test URLs and the separate QR payment view bypass the intro.

---

## Pass 3: Desktop Layout & Navigation

- **Container Geometry**: `1440px`–`1600px` max content container with `48px`–`64px` horizontal padding (`px-6 md:px-12 lg:px-16`).
- **Top Bar Contract**:
  - **Left**: `THE WOK` emblem lockup (single-line wordmark + minimal wok SVG mark).
  - **Center**: 5 single-line uppercase navigation links (`Menu`, `Set Table`, `Gallery`, `Drinks`, `Events`) in `13px` `DM Sans` Medium with `0.12em` tracking and active gold underline indicator.
  - **Right**: Golden-yellow pill CTA (`Book a Table`, `#FFC928` background, `#1B0D0B` bold text, `px-5 py-2.5`).
- **Height**: Compact `72px` header integrated seamlessly over the burgundy hero surface.

---

## Pass 4: Mobile Layout & Navigation

- **Breakpoints Checked**: `320px`, `375px`, `390px`, `430px`, `768px`.
- **Header**: Compact `60px` height with left brand wordmark and right accessible menu button (`min-w-[44px] min-h-[44px]`) plus quick reserve trigger.
- **Drawer**: Full-height espresso/burgundy mobile navigation sheet with staggered link reveals and direct section scrolling.
- **Mobile Reflow**:
  - Hero stacks typography on top and centers the active dish on the circular cream platter below without horizontal overflow.
  - Virtual Dining Table places the circular wooden table at the top, category pills below, horizontally swipeable dish cards, and a pinned/contiguous order summary card.
  - Expandable gallery converts from horizontal columns to a vertical tap-to-expand accordion.

---

## Pass 5: Color Palette & Background Transitions

Refined tokens sampled from the reference progression:

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--primary` | `#A50036` | Signature crimson-burgundy hero, marquee, reservation, and event backgrounds |
| `--primary-dark` | `#65051F` | Deep wine shadow tone, active hero interpolation for Kung Pao & Wonton states |
| `--primary-light` | `#C20A48` | Interactive hover accents and oversized drink numbering |
| `--accent` | `#FFC928` | Golden-yellow display highlights, primary CTA buttons, price badges |
| `--cream` | `#F5E7CD` | Circular hero dining platform, menu pages, warm card surfaces |
| `--paper` | `#FFFCF7` | High-contrast editorial background for Drinks & Menu sections |
| `--espresso` | `#1B0D0B` | Splash screen, dark contrast panels, deep footer base |
| `--terracotta` | `#853C20` | Warm spiced background state during Red Oil Wontons hero active slide |
| `--text-primary` | `#211A17` | Primary ink on cream and paper backgrounds |
| `--text-secondary` | `#75655D` | Muted editorial descriptions and ingredient annotations |
| `--border` | `#E6D9CB` | Restrained hairline borders on cream cards and menu spreads |

---

## Pass 6: Typography & Heading Hierarchy

- **Tall Condensed Dish & Hero Headings**: `Anton` (`uppercase`, line-height `0.88`, letter-spacing `-0.01em`, `clamp(2.75rem, 6.5vw, 6.75rem)`).
- **Section Headings & Editorial Banners**: `Barlow Condensed` ExtraBold (`800`, uppercase, line-height `0.92`, letter-spacing `0.01em`).
- **Oversized Drinks Statements**: `Archivo Black` (`900`, uppercase, line-height `0.86`, letter-spacing `-0.03em`, `clamp(3rem, 8vw, 7.5rem)`).
- **Expressive Accent Text**: `Playfair Display` Italic (`600 italic`) for culinary kickers and signature callouts.
- **Body & UI Controls**: `DM Sans` (`400`, `500`, `700`) with `tabular-nums` for all pricing, quantities, and reservation times.

---

## Pass 7: Circular Food Carousel (Hero)

- **Geometry**: Large circular cream platter (`#F5E7CD`) with subtle inner rim and warm drop shadow positioned on the right `64%` of the desktop viewport.
- **Trigonometric Path**: Dishes are positioned at polar coordinates `(centerX + radius * Math.cos(angle), centerY + radius * Math.sin(angle))`.
- **Featured Dishes**:
  1. **Truffle Xiao Long Bao** — Black truffle soup dumplings, Shanghainese pork broth, aged Chinkiang vinegar. Background state: `#A50036` (Signature Burgundy).
  2. **Red Oil Wontons** — Hand-folded pork & shrimp wontons,house-infused Sichuan chili oil, toasted sesame, crushed peanuts. Background state: `#7A1812` (Spiced Chili Crimson).
  3. **Kung Pao Prawns** — Wok-seared tiger prawns, Facing Heaven chilies, roasted cashews, Sichuan peppercorn glaze. Background state: `#65051F` (Deep Wine Reserve).
- **Coordinated Transition**: Selecting a dish or clicking prev/next rotates the angular offset along the circle via GSAP, scales the focal dish to `1.18`, scales peripheral dishes to `0.62`, reveals the two-tone white/gold condensed title, and staggers ingredient callout tags around the active plate.

---

## Pass 8: Interactive Table & Pricing ("Set Your Own Table")

- **Table Surface**: Realistic circular warm wooden/travertine table with concentric rim bevels, place settings, and 6 non-overlapping radial placement slots.
- **Interactive Capabilities**:
  - Browse across categories (`Dim Sum`, `From the Wok`, `Roast & Grill`, `Sides & Rice`).
  - Add dishes to the virtual table with smooth scale-in placement and realistic contact shadows.
  - Plates orbit around the table while dish artwork, price badges, quantity badges, and remove controls remain upright. Reduced-motion mode keeps the plates still.
  - Increment/decrement dish quantities or remove items directly from either the table slot or the order summary panel.
  - Instant subtotal, service charge, and total price calculation in tabular numerals.

---

## Pass 9: Cinematic Videos & Photographic Galleries

- **Cinematic Featured Section**: High-contrast wok cooking visual canvas with live flame/steam particle motion and HTML5 video loop fallback, paired with bold uppercase editorial overlay (`MASTERING THE BREATH OF THE WOK — WOK HEI`) and 4 overlapping sharp-edged cream cards (`border-radius: 4px`).
- **Dining at The WOK Gallery**: 5 expandable panels (`The Main Dining Hall`, `Wok Hei Kitchen Theater`, `The Lantern Lounge & Bar`, `Private Emperor's Table`, `Late Night Dim Sum Salon`). Clicking or hovering expands the active panel to `48%` width on desktop while others compress to `13%` width with smooth cubic-bezier/GSAP transitions.

---

## Pass 10: Menu Book & Reservation Form

- **Interactive Physical Menu Book**:
  - Starts as a tactile closed burgundy cover with embossed gold border and `THE WOK` crest.
  - Opening rotates the front cover `-180deg` around the left spine (`transform-origin: left center`, `perspective: 1800px`, `backface-visibility: hidden`).
  - Inside reveals a two-page cream paper spread: left page displays curated dish photography, chef notes, and spice/dietary legend; right page lists structured dishes with dotted leaders and prices across 5 spreads (`From the Wok`, `Roast`, `Dim Sum`, `Bar & Tea`, `Signatures`).
- **Book a Table**:
  - Validated with `react-hook-form` and `zod` (Guest Count 1–12, Date, Time Slot, Full Name, Phone Number, Optional Request).
  - Connected to Express backend `/api/reservations` which validates inputs, checks real slot capacity, prevents duplicate bookings, persists reservations, and returns a verified confirmation receipt.

---

## Pass 11: Scroll-Driven Animations, Horizontal Cards & Fire/Steam Comparison

- **Horizontal Drinks Experience**: Oversized headline switches dynamically (`SERIOUSLY DELICIOUS` -> `DANGEROUSLY DELICIOUS` -> `MUCH TOO DELICIOUS` -> `WILDLY DELICIOUS`) as the user scrolls or navigates across the 8 numbered cocktail cards (`01 Sichuan Rita` through `08 Champagne Rain`), each tilted with subtle alternating rotations (`-2deg`, `1.5deg`, `-1.5deg`, `2deg`).
- **Promotional Banner & Every Night Has a Mood**: Landscape Dim Sum Brunch Feast banner + horizontal lifestyle event cards.
- **Fire & Steam Comparison**: Split-screen interactive comparison with `clip-path: inset(0 ${100 - sliderPos}% 0 0)` separating the fiery wok toss (`FIRE`) from steaming bamboo baskets (`STEAM`), supporting pointer drag, touch drag, and keyboard arrow controls (`ArrowLeft` / `ArrowRight`).
- **Continuous Background Text**: The oversized `WOK HEAT / HAND-FOLDED / BAMBOO STEAM` and `TWO STATIONS / ONE KITCHEN / FIRE & STEAM` strips loop seamlessly in opposite directions without waiting for scrolling. Reduced-motion mode shows static text.

---

## Pass 12: Responsive Behavior, Spacing & Performance

- **Spacing Scale**: Strict `--space-1` (`4px`) to `--space-10` (`120px`) tokens.
- **No Horizontal Overflow**: `overflow-x: hidden` on root wrappers, bounded circular platter wrapper, and responsive clamp typography across `320px`–`1920px`.
- **Accessibility & Performance**: Semantic `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, explicit `aria-label` attributes on all icon/dish controls, keyboard navigation on the menu book and comparison slider, and `prefers-reduced-motion` support.
