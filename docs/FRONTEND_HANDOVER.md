# Gallery OIC — Frontend Engineering Handover

**Project**: Gallery OIC (`ପଟ୍ଟଚିତ୍ର`), Bhubaneswar, Odisha  
**Stack**: Next.js 15 App Router · React 19 · TypeScript · Tailwind CSS v4 · `motion/react` · `lenis` · `lucide-react` · `react-hook-form` + `zod`

---

## 1. Design Tokens

All palette, typography, spacing, radius, and elevation tokens are defined centrally in `app/globals.css` (`@theme inline` and `:root`). No raw hex colour values exist in component files outside `app/globals.css`.

### Colour Palette
| Token | CSS Variable | Value | Role |
| :--- | :--- | :--- | :--- |
| Paper | `--color-paper` | `#F5F0E6` | Primary warm archival rag background |
| Paper Deep | `--color-paper-deep` | `#EBE3D3` | Secondary alternating bands & recessed artwork mats |
| Ink | `--color-ink` | `#151311` | Primary text, headings, high-contrast surfaces |
| Ink Soft | `--color-ink-soft` | `#554C44` | Secondary editorial copy, captions, labels |
| Vermilion | `--color-vermilion` | `#B23121` | Primary CTA fill, active link accent, error & selection tint |
| Ochre | `--color-ochre` | `#C89332` | Pata-border corner diamonds, progress marker, subtle craft accent |
| Forest | `--color-forest` | `#1B3B2E` | Architectural full-bleed bands, available status, Heritage Green wall tone |
| Indigo | `--color-indigo` | `#1F3047` | Heritage pigment reference & placeholder seed tone |
| Hairline | `--color-hairline` | `rgba(21, 19, 17, 0.14)` | Structural 1px dividers, frame borders, table rules |
| Hairline Strong | `--color-hairline-strong` | `rgba(21, 19, 17, 0.24)` | Outer pata-border frame strokes, focus/hover frame edges |

### Physical Surface Craft
- **Paper grain overlay (`.paper-grain-overlay`)**: Static inline SVG `<feTurbulence>` noise (`fixed inset-0`, `3.5%` opacity, `mix-blend-mode: multiply`, `pointer-events: none`, no animation, hidden in `@media print`).
- **Recessed card mount (`.art-mat-recess`)**: Subtle inset shadow (`--shadow-mat-inset`) on archival mats framing uncropped artworks.
- **Wall-hung contact shadow (`.wall-hang-shadow`)**: Hairline-led elevation (`--shadow-wall` resting, `--shadow-wall-hover` on fine-pointer hover).
- **Selection & scrollbar**: Vermilion text highlight (`rgba(178, 49, 33, 0.18)`) and thin warm-paper gallery scrollbar.

---

## 2. Type Scale & Typographic Rules

Fonts are loaded via `next/font/google` in `app/layout.tsx`:
- **Display / Editorial Serif**: `Fraunces` (`--font-fraunces`, variable with `opsz` optical sizing axis, `display: swap`, preloaded).
- **UI / Body Sans**: `Instrument Sans` (`--font-instrument-sans`, weights `400`/`500`, `display: swap`, preloaded).
- **Odia Script**: `Noto Sans Oriya` (`--font-noto-sans-oriya`, weight `400`, `preload: false`, used only on `lang="or"` elements).

| Class / Role | Font | Size (`clamp`) | Line Height | Tracking | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `.gallery-h1` | Fraunces (300) | `clamp(2.5rem, 1.5rem + 4vw, 5.25rem)` | `1.04` | `-0.025em` | `opsz` 144, `text-wrap: balance` |
| `.gallery-h2` | Fraunces (300) | `clamp(1.85rem, 1.25rem + 2.2vw, 3.25rem)` | `1.08` | `-0.02em` | `opsz` 96, `text-wrap: balance` |
| `.gallery-display-statement` | Fraunces (300) | `clamp(2rem, 1.1rem + 3.2vw, 3.85rem)` | `1.16` | `-0.022em` | Oversized Home statement, `hanging-punctuation` |
| Body copy | Instrument Sans | `1rem` (`16px` base) | `1.6`–`1.78` | `0` | `max-w-[65ch]` prose measure, `text-wrap: pretty` |
| `.gallery-label` | Instrument Sans (500) | `0.6875rem` (`11px`) | `1.2` | `0.16em` | Uppercase metadata & museum index labels |

**Typographic conventions enforced sitewide**:
- Proper typographic apostrophes/quotes (`’`, `“`, `”`), em-dashes (`—`), multiplication sign (`×`) in all dimensions (`60 × 90 cm`), and `tabular-nums` on every dimension, accession number (`No. 001`), index (`01`), reading time, and count badge.

---

## 3. Spacing, Radii & Elevation System

- **Spacing scale**: Strict `4px` / `8px` increments (`--space-1: 4px` through `--space-24: 96px`). Section rhythm controlled by `.gallery-section` (`clamp(4.5rem, 3rem + 4.5vw, 7.5rem)`) and `.gallery-container` (`max-width: 1320px`, `clamp(1.25rem, 4vw, 3rem)` horizontal padding).
- **Radii**:
  - **Sitewide square gallery language**: `2px` (`rounded-[2px]`) across cards, mats, inputs, buttons, sheets, lightbox, room viewer, and dividers.
  - **Capsule navigation override ONLY**: `999px` (`rounded-full`) on the floating desktop/mobile capsule container, concentric `"Enquire"` button, and shortlist badge; `28px` on the expanded mobile sheet (`25px` inner double hairline).
- **Shadows (hairline-led elevation)**:
  - `--shadow-wall`: `0 1px 0 rgba(21,19,17,0.06), 0 12px 28px -18px rgba(21,19,17,0.22)`
  - `--shadow-wall-hover`: `0 1px 0 rgba(21,19,17,0.1), 0 20px 38px -18px rgba(21,19,17,0.28)`
  - `--shadow-mat-inset`: `inset 0 1px 3px rgba(21,19,17,0.08), inset 0 0 0 1px rgba(21,19,17,0.06)`
  - `--shadow-capsule`: `0 10px 30px -14px rgba(21,19,17,0.25)`

---

## 4. Component Inventory

### Layout & Shell (`src/components/layout/`)
- `SmoothScrollProvider.tsx`: Lenis smooth scrolling (`duration: 1.05`, disabled on `prefers-reduced-motion`), scroll-lock ref-counted context (`useScrollControl()`), and forward-scroll-to-top / Back-scroll-restoration handling.
- `SessionIntro.tsx`: First-visit-per-session `1.1s` pata-border drawing intro overlay (zero LCP penalty, click/scroll/key skippable).
- `PageTransition.tsx`: `~500ms` paper-panel `clip-path` wipe with pata-border leading edge on route changes; falls back to opacity fade if `clip-path` is unsupported.
- `Footer.tsx`: Multi-column architectural gallery footer (hides all `null` contact/social fields).

### Capsule Navigation (`src/components/nav/`)
- `Nav.tsx`: Fixed floating desktop capsule (`1120px` × `68px` → `960px` × `56px` on scroll), double-hairline + centered ochre diamond, concentric vermilion Enquire button, shortlist count badge.
- `NavLinks.tsx`: Centered primary links with active vermilion indicator and Artworks dropdown trigger.
- `ArtworksPanel.tsx`: Floating capsule extension panel (`8px` below nav) showing 6 theme links with hover artwork preview.
- `MobileSheet.tsx`: Mobile/tablet (`< 1024px`) floating capsule (`60px`) morphing in place into a `28px`-rounded sheet with shortlist badge and optional direct contacts.

### Art & Collector Tools (`src/components/art/`, `src/components/shortlist/`)
- `ArtImage.tsx`: Uncropped artwork mat renderer with `.art-mat-recess` inner shadow; renders deterministic Patachitra archival placeholder when `src === null`.
- `PataBorder.tsx`: Reusable decorative double-hairline + corner ochre diamond frame (`variant="frame" | "divider"`, `tone="paper" | "forest"`).
- `ArtworkCard.tsx`: Wall-hung artwork card with accession number (`No. 001`–`No. 012`), `<CursorZone label="View">`, museum caption plate, and sibling `<ShortlistButton variant="card" />`.
- `ArtworksCatalog.tsx`: URL-synced (`?category=&status=&size=&sort=`) filterable catalog with sticky bar (`backdrop-blur` gated to `md:`), empty state reset, and pure opacity grid reveal.
- `ArtworkDetailView.tsx`: 2-column detail view with museum caption plate, thumbnails, lightbox trigger, `"See it in a room"` trigger (auto-hidden if `dimensionsCm` missing), `<ShortlistButton variant="detail" />`, `"Print artwork sheet"`, and related works.
- `ArtworkLightbox.tsx` *(dynamically imported)*: Full-screen zoomable artwork inspector with Esc/arrow navigation and focus trap.
- `RoomViewer.tsx` *(dynamically imported)*: True-to-scale SVG wall viewer (200 cm sofa, 120 cm console, 160 cm bed), 3 brand-palette wall tones, GPU horizontal drag + magnetic center snap + keyboard arrows.
- `ArtworkPrintSheet.tsx`: Dedicated single-A4 print tear-sheet (`.print-only-sheet`, rendered strictly in `@media print`).
- `ShortlistProvider.tsx` / `ShortlistButton.tsx` / `ShortlistSheet.tsx`: `localStorage`-backed shortlist (`gallery-oci-shortlist`), responsive drawer/bottom-sheet, and multi-piece enquiry handoff into `EnquireSheet` + `submitEnquiry()`.

### Sections, Journal & UI (`src/components/sections/`, `src/components/journal/`, `src/components/ui/`)
- Home rhythm sections: `HeroSection.tsx` (wall-hung `No. 001`), `StatementSection.tsx` (oversized quote), `FeaturedWorksSection.tsx` (asymmetric editorial grid + mobile carousel with `Drag` cursor label), `CategoriesSection.tsx` (dense museum-label register), `CraftProcessSection.tsx`, `CommissionsBand.tsx` (full-bleed forest band with `Enquire` cursor label), `LatestJournalSection.tsx`, `VisitSection.tsx`.
- `PatachitraScrollUnroll.tsx` *(dynamically imported)*: Desktop (`>= 1024px`) `400vh` pinned horizontal unroll driven by a single `useScroll` progress value (`trackX`, travelling pata rails, `<= 4%` image parallax, transform-only progress diamond marker); vertical stack on `< 1024px` and reduced motion.
- `JournalIndex.tsx`, `JournalShareBar.tsx`: Category-filterable essays, computed reading time, copy-link + conditional WhatsApp share.
- `EnquiryForm.tsx`, `EnquireSheet.tsx`, `ContactFormSection.tsx`: Single `submitEnquiry()` pipeline (`react-hook-form` + `zod` + honeypot + optional `artworkSlugs`).
- `CursorLabel.tsx`, `GalleryButton.tsx`, `PaperSkeleton.tsx`: Fine-pointer desktop cursor labels (`View` / `Drag` / `Enquire`), tactile buttons, and paper-textured loading skeletons.

---

## 5. Motion Spec

- **Primary Easing**: `EASE_GALLERY = [0.22, 1, 0.36, 1]` (`src/lib/motion.ts`).
- **Allowed animated properties**: `transform`, `opacity`, and `clip-path` ONLY across the entire site. Layout animation (`motion` `layout` / `layout="position"`) is strictly isolated to `src/components/nav/Nav.tsx` and `src/components/nav/MobileSheet.tsx`.
- **Signature Moments (all disabled under `prefers-reduced-motion: reduce`)**:
  1. **Session Intro (`SessionIntro.tsx`)**: `1.1s` total (`0.62s` border SVG `pathLength` draw, `0.45s` wordmark fade, `0.36s` `clip-path` curtain exit). Runs once per session (`sessionStorage['gallery-oci-intro-seen']`), skippable immediately on pointer, wheel, touch, or keydown.
  2. **Route Wipe (`PageTransition.tsx`)**: `500ms` paper-panel `clip-path: inset(0% 0% 0% 0% -> 0% 0% 0% 100%)` synced with a `translateX(0vw -> 100vw)` pata-border leading edge. Skipped on initial load; never blocks browser Back or scroll restoration.
  3. **Patachitra Scroll Unroll (`PatachitraScrollUnroll.tsx`)**: Single `useScroll` on `400vh` desktop wrapper (`>= 1024px`) driving `translateX` track (`0% -> -75%`), travelling pata rails (`0% -> -35%`), panel image parallax (`-3.5% -> +3.5%`, strictly `<= 4%`), and progress diamond (`translateX` `0% -> 100%`).

---

## 6. Breakpoints & Responsive Behaviour

| Breakpoint | Width | Key Responsive Behaviour |
| :--- | :--- | :--- |
| Mobile | `360px – 767px` | Zero horizontal overflow; **no `backdrop-blur` or heavy filters anywhere** (solid paper `96%` capsule & sticky filter bar); `MobileSheet` floating capsule; `ShortlistSheet` renders as a bottom sheet; `/patachitra` renders as a plain vertical stack; Featured Works scrolls horizontally with snap. |
| Tablet | `768px – 1023px` | Desktop `backdrop-blur(14px)` enabled on `.capsule-surface` and sticky catalog bar; 2-column artwork grids; `ShortlistSheet` switches to right-side slide-over drawer; `/patachitra` remains vertical stack. |
| Desktop | `>= 1024px` | Full floating desktop Capsule `Nav` + `ArtworksPanel`; `/patachitra` activates pinned `400vh` horizontal unroll; fine-pointer (`@media (hover: hover) and (pointer: fine)`) desktop cursor labels activate; 3-column artwork grids and sticky detail caption plate. |

---

## 7. Accessibility Notes

- **Landmarks & Headings**: Single `<h1>` per page, semantic `<header>`, `<nav>`, `<main id="main-content">`, `<article>`, `<footer>`, and keyboard `"Skip to main content"` link.
- **Focus Management**: All modals and sheets (`MobileSheet`, `ArtworksPanel`, `EnquireSheet`, `ArtworkLightbox`, `RoomViewer`, `ShortlistSheet`) lock background scroll via `useScrollControl()`, trap `Tab`/`Shift+Tab`, close on `Escape`, and restore focus to their triggering button.
- **Touch Targets & Controls**: Interactive targets enforce `>= 44×44px` on touch controls; shortlist toggles expose `aria-pressed` and explicit artwork-specific `aria-label`; RoomViewer artwork exposes `role="slider"` with `ArrowLeft`/`ArrowRight`/`Home` keyboard movement.
- **Reduced Motion**: `MotionConfig reducedMotion="user"` + `usePrefersReducedMotion()` disables Lenis, SessionIntro, PageTransition wipe, horizontal scroll pinning, and reveal transforms.
- **Print**: `@media print` in `app/globals.css` hides navigation, footer, grain overlay, and screen UI to output one clean A4 sheet (`ArtworkPrintSheet`).

---

## 8. Performance Budget

- **Dynamic code splitting (`next/dynamic`)**: `ArtworkLightbox`, `RoomViewer` (`ssr: false`), and `PatachitraScrollUnroll` are split out of the initial Home and Catalog JS bundles.
- **Zero blur filters `< 768px`**: `.capsule-surface` and `ArtworksCatalog` sticky bar fall back to solid `--color-paper` below `768px` to maintain 60fps on mid-range Android devices.
- **Zero LCP impact from Intro**: `SessionIntro` renders strictly client-side above already-painted SSR HTML; hero content is never gated behind JS.
- **Pure math unit coverage**: `src/lib/gallery.test.ts`, `src/lib/enquiry.test.ts`, and `src/lib/roomScale.test.ts` run via `node:test`.

---

## 9. How to Swap Data, Images & SEO Metadata

1. **Gallery Contact & Brand Details**: Edit `src/config/site.ts`. Every `null` field automatically hides its UI across Home, Contact, Footer, Mobile Nav, WhatsApp links, and the A4 Print Sheet — filling in a field immediately reveals it without code edits.
2. **Per-Route SEO Titles & Descriptions**: Edit `src/config/seo.ts` (`routeSeo`) to update every static route's `<title>`, `<meta name="description">`, OpenGraph, and Twitter card in one place.
3. **Artworks & Photography**:
   - Place high-resolution uncropped photographs inside `public/images/artworks/` (e.g., `/images/artworks/shri-jagannath-trinity.jpg`).
   - Update each artwork's `images[].src`, `w`, `h`, `dimensionsCm`, `price` (INR integer or `null`), `artist`, `year`, `status`, and `story` in `src/data/artworks.ts`.
   - If hosting images on an external CDN, register the domain in `next.config.ts` (`images.remotePatterns`).
4. **Artists**: Populate `src/data/artists.ts` — the Artists section on `/about` automatically reveals itself as soon as the array has at least one entry.
5. **Journal Essays**: Replace sample entries in `src/data/posts.ts` (keep `slug`, `category`, `title`, `excerpt`, `body`, `image`). Reading time and `Article` JSON-LD update automatically.

---

## 10. Remaining Client-Provided Inputs

The following fields in `src/config/site.ts` and `src/data/*` are intentionally `null` / empty / sample until confirmed by Gallery OIC:

- [ ] `siteConfig.siteUrl` — Production domain URL (currently `null`; used for canonical URLs, `sitemap.ts`, `robots.ts`, and JSON-LD)
- [ ] `siteConfig.address` — Full Bhubaneswar street address (currently `null`)
- [ ] `siteConfig.hours` — Gallery visiting hours (currently `null`)
- [ ] `siteConfig.phone` — Direct gallery phone number (currently `null`)
- [ ] `siteConfig.whatsapp` — WhatsApp Business number with country code (currently `null`; auto-enables WhatsApp CTAs on Artwork Detail, Shortlist, Journal share, Contact, and Mobile Nav)
- [ ] `siteConfig.email` — Public gallery email address (currently `null`)
- [ ] `siteConfig.mapsUrl` & `siteConfig.mapEmbedUrl` — Google Maps link and HTTPS embed iframe URL (currently `null`)
- [ ] `siteConfig.socials` — Official `instagram`, `facebook`, `youtube` URLs (all currently `null`)
- [ ] `src/data/artworks.ts` — Real uncropped artwork photography (`images[].src`), confirmed artist names (`artist`), creation years (`year`), and prices (`price`, if disclosed publicly)
- [ ] `src/data/artists.ts` — Artist profiles, villages, portraits, and bios (currently `[]`)
- [ ] `src/data/posts.ts` — Final editorial essays & photography replacing sample entries
- [ ] Email notification credentials (`RESEND_API_KEY` + `ENQUIRY_NOTIFY_TO` / `ENQUIRY_NOTIFY_FROM` in environment variables) for outbound email alerts on new PostgreSQL enquiries

---

## 11. Journal

The `/journal` index and `/journal/[slug]` reader share a typed block model in `src/data/posts.ts` and pure helpers in `src/lib/journal.ts` (unit-tested in `src/lib/journal.test.ts`).

### Block Types (`JournalBlock`)
- `paragraph` — Standard body prose; the opening paragraph automatically styles its first 3–4 words as a tracked uppercase lead-in (no drop cap).
- `heading` — `level: 2 | 3` with optional `id`; automatically indexed into the desktop left-rail TOC and mobile `"In this story"` dropdown.
- `quote` — Italic Fraunces pull-quote with vermilion diamond ornament; `attribution: string | null` (hidden when `null`).
- `image` — Wide archival-mat figure (`src: string | null`, `alt`, `w`, `h`, optional `caption`) that opens `ArtworkLightbox`.
- `imagePair` — Two-up archival plates (`images: [JournalImageAsset, JournalImageAsset]`, shared `caption`), each opening `ArtworkLightbox`.
- `artwork` — `"Artwork in focus"` callout by `slug` (strictly hidden if slug is missing) with View, Enquire (`EnquireSheet`), and `ShortlistButton`.
- `list` — Unordered (ochre diamond markers) or `ordered: true` (`tabular-nums`).
- `divider` — Centered `PataBorder` fragment.
- `markdown` — Safe React parser for legacy/CMS paragraphs, `##`/`###` headings, lists, `*em*`, `**strong**`, and `[label](url)` links.

### Adding a Post
1. Add an entry to `posts` in `src/data/posts.ts` with `slug`, `title`, `dek`, `category` (`'Tradition' | 'Craft' | 'Collecting'`), `publishedAt` (ISO string or `null`), `author` (`string | null`), `heroImage`, `blocks[]`, and `artworkSlugs[]`.
2. Reading time (`computePostReadingTime`), TOC headings (`extractPostHeadings`), lightbox order (`collectPostLightboxImages`), `"From the gallery"` picks, and `Article` JSON-LD update automatically. Leave unknown dates/authors `null` so they stay hidden.

### Journal Components
- `src/components/journal/JournalIndex.tsx` — Editorial masthead, URL-synced sticky filter/search/view bar (`?category=&q=&view=`), asymmetric featured story, adaptive `Grid` / `Index` archive (with desktop fine-pointer hover preview), empty state, and `"Load more stories"` pagination.
- `src/components/journal/JournalArticleView.tsx` — 3-column reading layout (`200px` sticky TOC scrollspy · `66ch` reading column · `180px` share rail), dynamic `JournalBlockRenderer` + `ArtworkLightbox`, print-only URL footer, `"From the gallery"`, `"Continue reading"` prev/next links, and closing `"Interested in this theme?"` enquiry CTA.
- `src/components/journal/JournalBlockRenderer.tsx` *(dynamically imported)* — Renders all 9 block types with zero animation inside the prose column except subtle opacity image reveals.
- `src/components/journal/JournalShareBar.tsx` — Copy-link (with accessible status toast) and conditional WhatsApp share (`inline` and `rail` variants).
- `src/components/nav/CapsuleReadingProgress.tsx` — Traces the floating capsule's inner hairline in vermilion via `useScroll()` on `/journal/[slug]` (2px top-bar fallback under `prefers-reduced-motion`).
- `app/journal/error.tsx` — Editorial error boundary for `/journal`.
