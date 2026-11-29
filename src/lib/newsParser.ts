export interface ContentBlock {
  type: 'paragraph' | 'quote'
  text: string
}

/**
 * Strips surrounding quotes (straight or curly) from a pull-quote text string.
 */
export function cleanQuote(str: string): string {
  return str.replace(/^["“\s]+/, '').replace(/["”\s]+$/, '').trim()
}

/**
 * Editorial parser for GREYON dispatches.
 * Splits raw content on double newlines (`/\n\s*\n/`).
 * Lines or blocks starting with `> ` (or `>`) become pull-quotes.
 * Standard blocks become editorial paragraphs.
 */
export function parseEditorialContent(
  rawContent?: string | string[] | null
): ContentBlock[] {
  if (!rawContent) return []

  const rawBlocks: string[] = Array.isArray(rawContent)
    ? rawContent.flatMap((item) =>
        typeof item === 'string' ? item.split(/\n\s*\n/) : []
      )
    : typeof rawContent === 'string'
      ? rawContent.split(/\n\s*\n/)
      : []

  const blocks: ContentBlock[] = []

  for (const raw of rawBlocks) {
    const trimmed = raw.trim()
    if (!trimmed) continue

    if (trimmed.startsWith('>')) {
      const quoteText = cleanQuote(trimmed.replace(/^>\s*/, ''))
      if (quoteText) {
        blocks.push({
          type: 'quote',
          text: quoteText,
        })
      }
    } else {
      blocks.push({
        type: 'paragraph',
        text: trimmed,
      })
    }
  }

  return blocks
}

/**
 * Auto-computes reading time from word count.
 * Formula: Math.max(1, Math.ceil(words / 200)) -> "X MIN READ".
 */
export function computeReadTime(
  content?: string | string[] | null,
  excerpt?: string | null
): string {
  const parts: string[] = []
  if (excerpt && typeof excerpt === 'string') {
    parts.push(excerpt)
  }
  if (Array.isArray(content)) {
    parts.push(content.join(' '))
  } else if (typeof content === 'string') {
    parts.push(content)
  }

  const combined = parts.join(' ').trim()
  const words = combined ? combined.split(/\s+/).filter(Boolean).length : 0
  const minutes = Math.max(1, Math.ceil(words / 200))
  return `${minutes} MIN READ`
}
