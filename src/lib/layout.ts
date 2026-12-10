/**
 * Shared editorial layout primitives for the Schneitec Property design system.
 * Uses fluid viewport proportions so outer margins scale dynamically across
 * all screen sizes and remain balanced even when zoomed out (e.g., 50% zoom).
 */

/**
 * Dynamic outer container aligned across navbar, banners, split sections, and grids.
 * Keeps ~3% viewport side margin plus fluid clamp padding across all resolutions and zoom levels.
 */
export const EDITORIAL_CONTAINER =
  'mx-auto w-full max-w-[94vw] px-[clamp(16px,2vw,36px)]'

/**
 * Fluid vertical section spacing calibrated for mobile, laptop, and wide/zoomed-out viewports.
 */
export const EDITORIAL_SECTION = 'py-[clamp(40px,4.5vw,80px)]'

/**
 * Dynamic top offset for non-hero pages sitting beneath the fixed navigation header.
 */
export const EDITORIAL_PAGE_OFFSET =
  'pt-[clamp(88px,8vw,128px)] pb-[clamp(48px,5vw,80px)]'
