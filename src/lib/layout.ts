/**
 * Shared editorial layout primitives for the Schneitec Property design system.
 * Enforces unified 1480px outer container alignment, disciplined vertical spacing,
 * and WCAG AA high-contrast surface tokens across pages.
 */

/**
 * Unified outer container aligned across navbar, banners, split sections, and grids.
 */
export const EDITORIAL_CONTAINER =
  'mx-auto w-full max-w-[1480px] px-4 sm:px-6 lg:px-10 xl:px-12'

/**
 * Capped vertical section spacing calibrated for 1280x720 and 1366x768 viewports.
 */
export const EDITORIAL_SECTION = 'py-10 sm:py-12 lg:py-16 xl:py-20'

/**
 * Top offset for non-hero pages sitting beneath the fixed navigation header.
 */
export const EDITORIAL_PAGE_OFFSET = 'pt-24 sm:pt-28 lg:pt-32 pb-12 sm:pb-16 lg:pb-20'
