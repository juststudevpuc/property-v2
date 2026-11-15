import { useRef, useMemo } from 'react'
import { motion, useInView } from 'framer-motion'
import { cn } from '@/lib/utils'

export type OdometerToken =
  | {
      type: 'static'
      char: string
      id: string
    }
  | {
      type: 'digit'
      digit: number
      positionFromRight: number
      id: string
    }

/**
 * Parses any string or number into tokens for mechanical odometer rendering.
 * Groups contiguous digits together so that each digit receives its correct
 * positional weight (ones, tens, hundreds, thousands, etc.).
 *
 * Supports single numbers ("9"), ranges ("101 - 156"), formatted numbers with
 * commas ("733 - 1,223"), and currency/unit suffixes ("125 MB*").
 */
function parseOdometerTokens(rawVal: string | number): OdometerToken[] {
  const str = String(rawVal)
  const tokens: OdometerToken[] = []
  const isDigit = (c: string) => c >= '0' && c <= '9'

  let i = 0
  let tokenIndex = 0

  while (i < str.length) {
    const char = str[i]

    if (isDigit(char)) {
      // Find the contiguous number cluster (allowing thousands-separator commas)
      let j = i
      let digitCountInGroup = 0

      while (j < str.length) {
        const nextChar = str[j]
        if (isDigit(nextChar)) {
          digitCountInGroup++
          j++
        } else if (nextChar === ',' && j + 1 < str.length && isDigit(str[j + 1])) {
          // Comma inside a formatted number (e.g., 1,223)
          j++
        } else {
          break
        }
      }

      // Assign positional weights from right to left
      let digitsRemainingInGroup = digitCountInGroup
      for (let k = i; k < j; k++) {
        const c = str[k]
        if (isDigit(c)) {
          digitsRemainingInGroup--
          tokens.push({
            type: 'digit',
            digit: parseInt(c, 10),
            positionFromRight: digitsRemainingInGroup,
            id: `digit-${tokenIndex++}`,
          })
        } else {
          // Static separator comma
          tokens.push({
            type: 'static',
            char: c,
            id: `static-${tokenIndex++}`,
          })
        }
      }

      i = j
    } else {
      tokens.push({
        type: 'static',
        char,
        id: `static-${tokenIndex++}`,
      })
      i++
    }
  }

  return tokens
}

/**
 * Builds the stacked digit strip for an individual mechanical wheel.
 * Lower-order digits (ones, tens) spin through intermediate 0-9 ticks
 * to simulate the momentum of physical gear engagement.
 */
function getDigitStrip(
  targetDigit: number,
  positionFromRight: number
): {
  digitsList: number[]
  targetIndex: number
} {
  // Lower-order digits spin through an extra 0-9 cycle
  let extraCycles = 0
  if (positionFromRight === 0 || positionFromRight === 1) {
    extraCycles = 1
  } else if (targetDigit === 0) {
    extraCycles = 1
  }

  const digitsList: number[] = []

  // Add intermediate spinning cycles
  for (let c = 0; c < extraCycles; c++) {
    for (let d = 0; d <= 9; d++) {
      digitsList.push(d)
    }
  }

  // Add the final descent to the target digit
  for (let d = 0; d <= targetDigit; d++) {
    digitsList.push(d)
  }

  const targetIndex = digitsList.length - 1

  return { digitsList, targetIndex }
}

interface DigitDrumProps {
  digit: number
  positionFromRight: number
  fromDigit: number
  isInView: boolean
}

/**
 * An individual mechanical odometer digit drum.
 */
function DigitDrum({
  digit,
  positionFromRight,
  fromDigit,
  isInView,
}: DigitDrumProps) {
  const { digitsList, targetIndex } = useMemo(
    () => getDigitStrip(digit, positionFromRight),
    [digit, positionFromRight]
  )

  // Natural odometer timing:
  // - Ones place: fast spin (1.1s)
  // - Higher places: heavier mechanical inertia settle (1.6s + pos * 0.25s)
  const duration =
    positionFromRight === 0 ? 1.1 : 1.6 + positionFromRight * 0.25

  const fromIndex = Math.min(Math.max(fromDigit, 0), digitsList.length - 1)

  return (
    <span
      className="inline-flex flex-col overflow-hidden tabular-nums align-baseline"
      style={{
        height: '1em',
        lineHeight: '1em',
        verticalAlign: 'baseline',
      }}
    >
      <motion.span
        initial={{ y: `-${(fromIndex / digitsList.length) * 100}%` }}
        animate={
          isInView
            ? { y: `-${(targetIndex / digitsList.length) * 100}%` }
            : { y: `-${(fromIndex / digitsList.length) * 100}%` }
        }
        transition={{
          duration,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="inline-flex flex-col tabular-nums select-none"
      >
        {digitsList.map((d, idx) => (
          <span
            key={idx}
            className="flex items-center justify-center tabular-nums"
            style={{ height: '1em', lineHeight: '1em' }}
          >
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  )
}

export interface OdometerCounterProps {
  /**
   * The numeric string or number to animate (e.g. "9", "101 - 156", "733 - 1,223", "125 MB*").
   */
  value: string | number
  /**
   * Optional starting digit baseline, defaulting to 0.
   */
  from?: number
  /**
   * Optional container styling.
   */
  className?: string
}

export default function OdometerCounter({
  value,
  from = 0,
  className,
}: OdometerCounterProps) {
  const containerRef = useRef<HTMLSpanElement>(null)
  const isInView = useInView(containerRef, { once: true, amount: 0.4 })

  const tokens = useMemo(() => parseOdometerTokens(value), [value])

  return (
    <span
      ref={containerRef}
      className={cn('inline-flex items-baseline tabular-nums select-none', className)}
      style={{ fontVariantNumeric: 'tabular-nums' }}
    >
      {tokens.map((token) => {
        if (token.type === 'static') {
          return (
            <span key={token.id} className="whitespace-pre tabular-nums">
              {token.char}
            </span>
          )
        }

        return (
          <DigitDrum
            key={token.id}
            digit={token.digit}
            positionFromRight={token.positionFromRight}
            fromDigit={from}
            isInView={isInView}
          />
        )
      })}
    </span>
  )
}

export { OdometerCounter }
