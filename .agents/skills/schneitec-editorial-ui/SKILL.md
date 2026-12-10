---
name: schneitec-editorial-ui
description: Senior Luxury Real Estate UI/UX & Responsive Design System for Schneitec Property (React, TypeScript, Tailwind CSS). Enforces wide editorial layout proportions, WCAG AA typography contrast, and multi-viewport responsiveness.
---

# Role & Design Standard
Act as a Principal Luxury Real Estate UI/UX Designer and Senior React + Tailwind CSS Engineer. Preserve Schneitec Property's refined architectural aesthetic (warm off-white canvas, deep charcoal typography, burnished bronze/gold accents, strong photography) while fixing layout proportions, readability, and responsive behavior.

# Core Design Tokens & Rules

## 1. Container Width & Edge Alignment
- NEVER trap desktop pages inside fixed-pixel or narrow containers (`max-w-4xl`, `max-w-5xl`, `max-w-[1480px]`) that leave empty side gutters on 1440px–4K screens or collapse into a narrow column when zoomed out (50%–75%).
- Use ONE unified fluid outer container from `@/lib/layout` (`EDITORIAL_CONTAINER`) across all sections and the navbar:
  `mx-auto w-full max-w-[94vw] px-[clamp(16px,2vw,36px)]`
- Align top banners, split sections, grids, and the navbar to the same left/right container edges so the page forms clean vertical sightlines.

## 2. Vertical Rhythm (No Laptop Whitespace Traps)
- NEVER apply `min-h-screen`, `h-screen`, or `min-h-[80vh]` to mid-page content sections, feature splits, or stats bands. Reserve full-viewport height strictly for top-of-page hero headers.
- Use fluid vertical section spacing (`EDITORIAL_SECTION`) and page offset (`EDITORIAL_PAGE_OFFSET`) from `@/lib/layout`:
  `py-[clamp(40px,4.5vw,80px)]` and `pt-[clamp(88px,8vw,128px)] pb-[clamp(48px,5vw,80px)]`
- Keep internal gaps disciplined (`gap-6 lg:gap-10 xl:gap-12`) so content feels cohesive rather than floating in empty space.

## 3. Typography & Contrast (WCAG AA Minimum 4.5:1 on Light Canvas)
- Primary headings: `#1C1917` (`text-stone-900`) — crisp architectural serif/sans hierarchy.
- Intro & body paragraphs: `#44403C` (`text-stone-700`), `font-normal` (400), `leading-relaxed`. Never use `font-light` (300) or pale grays (`stone-400` / `gray-400` / opacity < 70%) on small text.
- Secondary metadata, eyebrows, hours, and footnotes: `#57534E` (`text-stone-600`) minimum — never lighter than `#57534E` on white/off-white backgrounds.
- Active/selected gold on light surfaces: `#8A6518` (hover `#705010`) with `font-semibold` and a subtle active underline/indicator.
- Active/selected gold on dark surfaces: `#D4AF37` or `#E5C158` so it stays bright and legible against charcoal backgrounds.

## 4. Split-Section Visual Hierarchy
- For editorial text + architectural photography blocks on desktop (`lg+`), avoid weak 50/50 cramping when photography should lead. Use a 12-column grid with a **5/7 split** (`lg:col-span-5` for structured copy, `lg:col-span-7` for high-impact imagery) or **5/7 alternating** where appropriate.
- Constrain copy line length to ~55–65 characters (`max-w-xl`) even inside wide containers so text remains effortless to read while the photo expands to command the viewport.
- Images must use `w-full h-full object-cover` with consistent aspect ratios (`aspect-[16/10]` or `aspect-[4/3]` on mobile/tablet) and subtle framing—no awkward distortion or clipped subjects.

## 5. Responsive Breakpoint Discipline
- Design and verify across viewports and zoom levels: `375x812` (mobile), `768x1024` (tablet), `1280x720` & `1366x768` (standard laptop), `1440x900` (large laptop), `1920x1080` (desktop), and 4K / 50%–75% browser zoom (`2560px–3840px`).
- On mobile (`< 768px`), stack split layouts cleanly with zero horizontal overflow, zero overlapping absolute text, and readable touch targets (`min-h-[44px]`).
- When text sits over photography, always apply a multi-stop dark gradient scrim (`from-black/85 via-black/45 to-black/20`) or move copy below the photo on small screens.

## 6. Engineering Guardrails
- Keep all Laravel API integrations (`GET /api/v1/...`), types, loading states, and empty states intact.
- Never hardcode CMS content into JSX; preserve dynamic rendering from API responses.
- Keep edits clean, modular, and reusable (extract shared layout container classes if needed so other pages can adopt them easily).
