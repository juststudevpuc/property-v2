import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Sparkles, Home, CheckCircle2, Image as ImageIcon } from 'lucide-react'
import type { ProjectPayload } from '@/lib/api'

interface ProjectMonographPreviewProps {
  form: ProjectPayload
}

/**
 * ProjectMonographPreview
 * ─────────────────────────────────────────────────────────────
 * Interactive architectural monograph preview for the admin drawer.
 * Simulates the live visitor experience on ProjectDetailPage.tsx,
 * including active typology switching with 6 specifications,
 * interactive amenity photo switching, and the milestone bar.
 */
export default function ProjectMonographPreview({ form }: ProjectMonographPreviewProps) {
  const [activeHouseIndex, setActiveHouseIndex] = useState(0)
  const [activeAmenityIndex, setActiveAmenityIndex] = useState(0)

  const activeHouse = form.house_types[activeHouseIndex] || form.house_types[0]
  const activeAmenity = form.amenities[activeAmenityIndex] || form.amenities[0]

  const houseSpecs = activeHouse?.specs || {
    landArea: '—',
    usableArea: '—',
    bedroom: '—',
    bathroom: '—',
    powderRoom: '—',
    parking: '—',
  }

  const specsList = [
    { label: 'Land Area', value: houseSpecs.landArea || '—' },
    { label: 'Usable Area', value: houseSpecs.usableArea || '—' },
    { label: 'Bedroom', value: houseSpecs.bedroom || '—' },
    { label: 'Bathroom', value: houseSpecs.bathroom || '—' },
    { label: 'Powder Room', value: houseSpecs.powderRoom || '—' },
    { label: 'Parking', value: houseSpecs.parking || '—' },
  ]

  const validGallery = form.gallery_images.filter((img) => img.url?.trim())

  return (
    <div className="space-y-12 pb-12 select-none font-sans text-stone-900 bg-[#faf8f6]">
      {/* ── 1. Hero Monograph Banner ── */}
      <section className="relative aspect-[16/10] sm:aspect-[21/9] w-full overflow-hidden bg-stone-900 border border-stone-200/80">
        {form.cover_image ? (
          <img
            src={form.cover_image}
            alt={form.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-stone-900 text-stone-500">
            <span className="text-xs uppercase tracking-widest font-mono">No Hero Visual Set</span>
          </div>
        )}

        {/* Ambient Gradient Overlays */}
        <div className="absolute inset-0 bg-stone-950/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/30 to-transparent pointer-events-none" />

        {/* Hero Copy */}
        <div className="absolute bottom-6 left-6 right-6 sm:bottom-10 sm:left-10 sm:right-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#c4a35a] font-medium">
                {form.category || 'RESIDENCE'} · BANGKOK METROPOLIS
              </span>
              {form.is_published ? (
                <span className="text-[9px] uppercase tracking-wider bg-emerald-950/80 text-emerald-300 border border-emerald-700/50 px-2 py-0.5 font-medium">
                  LIVE PUBLISHED
                </span>
              ) : (
                <span className="text-[9px] uppercase tracking-wider bg-amber-950/80 text-amber-300 border border-amber-700/50 px-2 py-0.5 font-medium">
                  DRAFT ARCHIVE
                </span>
              )}
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-light text-white tracking-tight">
              {form.title || 'Untitled Residence'}
            </h1>

            {form.tagline && (
              <p className="text-xs sm:text-sm text-stone-300 font-light max-w-lg leading-relaxed">
                {form.tagline}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {form.starting_price && (
              <div className="bg-stone-900/80 backdrop-blur-md px-4 py-2 border border-stone-700 text-right">
                <span className="block text-[8px] uppercase tracking-widest text-stone-400">
                  VALUATION FROM
                </span>
                <span className="text-sm sm:text-base font-serif text-[#c4a35a] font-medium">
                  {form.starting_price}
                </span>
              </div>
            )}

            {form.video_url && (
              <a
                href={form.video_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-white/10 hover:bg-white/20 text-white text-[10px] uppercase tracking-wider border border-white/20 transition-colors"
              >
                <Play className="w-3 h-3 text-[#c4a35a] fill-[#c4a35a]" />
                <span>Film</span>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ── 2. Spatial Philosophy & Proportions ── */}
      <section className="px-6 sm:px-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-stone-200/80 pb-10">
          <div className="lg:col-span-4">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#c4a35a] font-medium block mb-2">
              SPATIAL PHILOSOPHY
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-light text-stone-900 leading-snug">
              Bespoke Sanctuary of Quiet Distinction
            </h2>
          </div>

          <div className="lg:col-span-8 space-y-4 text-xs sm:text-sm text-stone-600 font-light leading-relaxed">
            {form.overview ? (
              <p>{form.overview}</p>
            ) : (
              <p className="italic text-stone-400">Overview / Paragraph 1 not provided.</p>
            )}
            {form.design_approach && (
              <p>{form.design_approach}</p>
            )}
          </div>
        </div>

        {/* Key Proportions Strip */}
        {form.key_stats.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 pt-2">
            {form.key_stats.map((stat, idx) => (
              <div key={idx} className="bg-white border border-stone-200/80 p-4 text-center">
                <span className="font-serif text-xl sm:text-2xl font-light text-stone-900 block mb-1">
                  {stat.value || '—'}
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-stone-500 font-medium">
                  {stat.label || 'Metric'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── 3. Interactive Residence Typologies Switcher + 6 Specs ── */}
      {form.house_types.length > 0 && (
        <section className="px-6 sm:px-10 space-y-6 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-stone-200/80">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#c4a35a] font-medium block mb-1">
                RESIDENCE TYPOLOGIES
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-light text-stone-900">
                Curated Living Floorplans & Perspectives
              </h3>
            </div>

            {/* Typology Switcher Pills */}
            <div className="flex flex-wrap gap-2">
              {form.house_types.map((house, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveHouseIndex(idx)}
                  className={`px-3.5 py-1.5 text-xs uppercase tracking-wider font-medium transition-colors cursor-pointer border ${
                    activeHouseIndex === idx
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
                  }`}
                >
                  {house.name || `Plan ${idx + 1}`}
                </button>
              ))}
            </div>
          </div>

          {/* Active Typology Display */}
          {activeHouse && (
            <div className="bg-white border border-stone-200/80 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 items-center">
              <div className="lg:col-span-7">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100 border border-stone-200">
                  {activeHouse.image ? (
                    <img
                      src={activeHouse.image}
                      alt={activeHouse.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-stone-400">
                      <Home className="w-8 h-8 mb-2 opacity-30" />
                      <span className="text-[10px] uppercase tracking-wider">No Perspective Image</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#c4a35a] font-medium block mb-1">
                    {activeHouse.subtitle || 'BESPOKE TYPOLOGY'}
                  </span>
                  <h4 className="font-serif text-2xl font-light text-stone-900">
                    {activeHouse.name}
                  </h4>
                </div>

                {/* 6 Specs Grid */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  {specsList.map((spec, sIdx) => (
                    <div key={sIdx} className="border-b border-stone-200/60 pb-2">
                      <span className="block text-[8px] uppercase tracking-wider text-stone-400 mb-0.5">
                        {spec.label}
                      </span>
                      <span className="text-xs font-medium text-stone-800">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ── 4. Interactive Curated Amenities Photo Switcher ── */}
      {form.amenities.length > 0 && (
        <section className="px-6 sm:px-10 space-y-6 pt-4">
          <div className="pb-4 border-b border-stone-200/80">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#c4a35a] font-medium block mb-1">
              CURATED AMENITIES
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-light text-stone-900">
              Wellness, Leisure &amp; Private Sanctuaries
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Menu */}
            <div className="lg:col-span-5 space-y-1">
              {form.amenities.map((amenity, idx) => {
                const isActive = activeAmenityIndex === idx
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveAmenityIndex(idx)}
                    className={`w-full text-left p-3 text-xs uppercase tracking-wider transition-all flex items-center justify-between border cursor-pointer ${
                      isActive
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-700 border-stone-200/80 hover:border-stone-400'
                    }`}
                  >
                    <span>{amenity.name || `Amenity #${idx + 1}`}</span>
                    <Sparkles className={`w-3 h-3 ${isActive ? 'text-[#c4a35a]' : 'text-stone-300'}`} />
                  </button>
                )
              })}
            </div>

            {/* Right Photo View */}
            <div className="lg:col-span-7">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100 border border-stone-200/80">
                {activeAmenity?.image ? (
                  <img
                    src={activeAmenity.image}
                    alt={activeAmenity.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-stone-400">
                    <ImageIcon className="w-8 h-8 mb-2 opacity-30" />
                    <span className="text-[10px] uppercase tracking-wider">No Amenity Photo</span>
                  </div>
                )}
                {activeAmenity?.name && (
                  <div className="absolute bottom-3 left-3 bg-stone-950/80 text-white px-3 py-1 text-[10px] uppercase tracking-wider">
                    {activeAmenity.name}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── 5. Lightbox Gallery Slides ── */}
      {validGallery.length > 0 && (
        <section className="px-6 sm:px-10 space-y-4 pt-4">
          <div className="pb-3 border-b border-stone-200/80">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#c4a35a] font-medium block mb-1">
              PHOTOGRAPHIC MONOGRAPH
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-light text-stone-900">
              Gallery Studies
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {validGallery.map((slide, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100 border border-stone-200">
                  <img
                    src={slide.url}
                    alt={slide.caption || 'Slide'}
                    className="w-full h-full object-cover"
                  />
                </div>
                {slide.caption && (
                  <p className="text-[11px] text-stone-500 italic text-center">
                    {slide.caption}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── 6. Structural Milestone Bar ── */}
      <section className="px-6 sm:px-10 pt-4">
        <div className="bg-white border border-stone-200/80 p-6 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#c4a35a] font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {form.audit_label || 'DEVELOPMENT AUDIT'}
            </span>
            <span className="text-xs font-mono font-medium text-stone-900">
              {form.progress_percent}% COMPLETED
            </span>
          </div>

          {/* Animated Execution Bar */}
          <div className="w-full h-2 bg-stone-100 border border-stone-200 overflow-hidden">
            <div
              className="h-full bg-[#18392f] transition-all duration-700 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, form.progress_percent))}%` }}
            />
          </div>

          <p className="text-xs text-stone-500 font-light italic">
            {form.progress_text || 'Construction of the residence project is completed'}
          </p>
        </div>
      </section>
    </div>
  )
}
