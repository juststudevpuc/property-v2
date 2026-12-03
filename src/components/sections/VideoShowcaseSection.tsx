import { useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { EDITORIAL_CONTAINER, EDITORIAL_SECTION } from '@/lib/layout'

interface VideoShowcaseSectionProps {
  src?: string
  fallbackSrc?: string
  ariaLabel?: string
  className?: string
}

export default function VideoShowcaseSection({
  src = '/Blueprint.mp4',
  fallbackSrc,
  ariaLabel = 'Architectural Atmosphere Film',
  className,
}: VideoShowcaseSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    video.muted = true
    video.play().catch(() => {
      // Browser autoplay policy fallback
    })
  }, [src])

  return (
    <section
      className={cn('relative w-full bg-[#faf8f6]', EDITORIAL_SECTION, className)}
      aria-label={ariaLabel}
    >
      <div className={EDITORIAL_CONTAINER}>
        {/* Editorial Film Header */}
        <div className="max-w-xl mb-8 sm:mb-10">
          <div className="flex items-center gap-3 mb-2.5">
            <span className="w-8 h-[1px] bg-[#8A6518]" />
            <span className="text-xs uppercase tracking-[0.25em] text-[#8A6518] font-semibold">
              CINEMATIC ESSAY
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-normal text-stone-900 tracking-tight">
            {ariaLabel}
          </h2>
        </div>

        {/* Framed Architectural Video Player */}
        <div className="relative w-full aspect-[16/10] lg:aspect-[21/9] rounded-none overflow-hidden border border-stone-300/70 bg-[#1C1917] shadow-none">
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover block"
          >
            <source src={src} type="video/mp4" />
            {fallbackSrc && <source src={fallbackSrc} type="video/mp4" />}
            {src === '/staying.mp4' && <source src="/statying.mp4" type="video/mp4" />}
            {src === '/Blueprint.mp4' && <source src="/Blueprint-blueprint.mp4" type="video/mp4" />}
            Your browser does not support HTML5 video playback.
          </video>

          {/* Multi-stop Contrast Scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20 pointer-events-none" />

          {/* Clean Play Indicator Badge in corner */}
          <div className="hidden sm:flex absolute bottom-5 left-5 sm:bottom-7 sm:left-7 z-10 items-center gap-3 backdrop-blur-md bg-[#1C1917]/75 px-4 py-2 rounded-none border border-white/20 text-[#FAF8F6] text-xs tracking-widest uppercase shadow-none">
            <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse" />
            <span>4K CINEMATIC ATMOSPHERE</span>
          </div>
        </div>
      </div>
    </section>
  )
}
