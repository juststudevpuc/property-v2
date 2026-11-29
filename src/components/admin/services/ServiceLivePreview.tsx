import React from 'react'
import type { ServicePayload } from '@/lib/api'

/* ─── Types ─────────────────────────────────────────────────── */

interface ServiceLivePreviewProps {
  item: ServicePayload & { id?: number }
}

/**
 * Live interactive Monograph Preview for Services & Stewardship items.
 * Faithfully mirrors public frontend layout and typography in ServicesPage.tsx.
 */
export const ServiceLivePreview: React.FC<ServiceLivePreviewProps> = ({ item }) => {
  const isCareSlide = item.section_type === 'care_slide'

  if (isCareSlide) {
    const bullets = (item.bullets || []).filter((b) => b && b.trim())
    const hasContact =
      Boolean(item.contact_desk) ||
      Boolean(item.contact_phone) ||
      Boolean(item.contact_email) ||
      Boolean(item.contact_hours)

    return (
      <div className="bg-white border border-stone-200 p-6 md:p-10 select-none">
        {/* Monograph Eyebrow Tag */}
        <div className="flex items-center justify-between border-b border-stone-100 pb-4 mb-8">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#c4a35a] bg-[#faf8f6] px-2 py-0.5 border border-stone-200">
              {item.tab_name || '01 / Home Check-Up'}
            </span>
            <span className="text-[11px] uppercase tracking-widest text-stone-400">
              Architectural Home Care Preview
            </span>
          </div>
          <span
            className={`text-[10px] uppercase tracking-widest px-2 py-0.5 font-medium ${
              item.is_published
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-stone-100 text-stone-500 border border-stone-200'
            }`}
          >
            {item.is_published ? 'Published' : 'Draft'}
          </span>
        </div>

        {/* 2-Column Split Exhibition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Details */}
          <div className="lg:col-span-5 space-y-4">
            {item.subtitle && (
              <span className="font-sans text-xs tracking-[0.25em] uppercase text-[#c4a35a] block font-medium">
                {item.subtitle}
              </span>
            )}

            <h3 className="font-sans text-2xl sm:text-3xl font-light text-stone-900 tracking-tight leading-tight">
              {item.title || 'Untitled Care Protocol'}
            </h3>

            {item.intro && (
              <p className="text-sm font-light text-stone-600 leading-relaxed">
                {item.intro}
              </p>
            )}

            {bullets.length > 0 && (
              <div className="pt-2 space-y-3">
                {bullets.map((bullet, idx) => (
                  <div key={idx} className="flex items-start">
                    <span className="text-[#c4a35a] font-light mr-3 select-none">—</span>
                    <p className="text-xs sm:text-sm font-light text-stone-600 leading-relaxed">
                      {bullet}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Direct Stewardship Contact Block */}
            {hasContact && (
              <div className="border-y border-stone-200/80 py-4 my-4 text-xs font-light text-stone-600 space-y-2 bg-[#faf8f6]/60 p-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#c4a35a] font-semibold">
                    {item.contact_desk || 'Stewardship & Advisory Desk'}
                  </span>
                  {item.contact_hours && (
                    <span className="text-[11px] text-stone-400 tracking-wider">
                      {item.contact_hours}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  {item.contact_phone && (
                    <span className="text-stone-900 font-medium">
                      {item.contact_phone}
                    </span>
                  )}
                  {item.contact_phone && item.contact_email && (
                    <span className="text-stone-300">•</span>
                  )}
                  {item.contact_email && (
                    <span className="text-stone-900 border-b border-stone-300 pb-0.5">
                      {item.contact_email}
                    </span>
                  )}
                </div>
              </div>
            )}

            {item.footnote && (
              <p className="text-[11px] text-stone-400 italic tracking-wide">
                {item.footnote}
              </p>
            )}
          </div>

          {/* Right Photographic Monograph Frame */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100 border border-stone-200/80">
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-stone-400">
                  <span className="text-xs uppercase tracking-widest mb-1">
                    No Image Specified
                  </span>
                  <span className="text-[11px] font-mono text-stone-300">
                    Paste HTTPS Image URL in Editor
                  </span>
                </div>
              )}

              {/* Corner Tag */}
              <div className="absolute bottom-3 right-3 pointer-events-none">
                <span className="text-[10px] uppercase tracking-widest text-white/90 bg-[#18392f]/80 px-2.5 py-1 backdrop-blur-xs">
                  {item.tab_name || 'Protocol Stage'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Brokerage Protocol Live Preview
  const bullets = (item.bullets || []).filter((b) => b && b.trim())

  return (
    <div className="bg-[#23150d] text-[#faf8f6] p-8 md:p-12 border border-[#3d2518] rounded-none select-none">
      <div className="flex items-center justify-between border-b border-[#3d2518] pb-4 mb-6">
        <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#f5e6d3]">
          {item.tab_name || 'PROTOCOL 01 // SUBSIDIARY'}
        </span>
        <span
          className={`text-[10px] uppercase tracking-widest px-2 py-0.5 font-medium ${
            item.is_published
              ? 'bg-[#18392f] text-emerald-200 border border-emerald-700/50'
              : 'bg-stone-800 text-stone-400 border border-stone-700'
          }`}
        >
          {item.is_published ? 'Published' : 'Draft'}
        </span>
      </div>

      <div className="max-w-xl space-y-4">
        <h3 className="font-sans text-3xl sm:text-4xl font-light text-white tracking-tight leading-tight">
          {item.title || 'Asset Management Protocol'}
        </h3>

        {item.subtitle && (
          <h4 className="text-xs uppercase tracking-widest text-[#f5e6d3]/80 font-medium">
            {item.subtitle}
          </h4>
        )}

        {item.intro && (
          <p className="text-sm sm:text-base font-light text-stone-300 leading-relaxed">
            {item.intro}
          </p>
        )}

        {bullets.length > 0 && (
          <div className="pt-3 space-y-2.5 border-t border-[#3d2518] mt-4">
            {bullets.map((bullet, idx) => (
              <div key={idx} className="flex items-start">
                <span className="text-[#c4a35a] font-light mr-3 select-none">—</span>
                <p className="text-xs sm:text-sm font-light text-stone-300 leading-relaxed">
                  {bullet}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
export default ServiceLivePreview
