import React, { useState, useEffect } from 'react'
import { Save, Check, RefreshCw, Sliders, Image, Tag, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { fetchAdminSiteSettings, updateAdminSiteSettings } from '@/lib/api'
import { ImageUrlField } from '@/components/admin/ImageUrlField'

interface SettingsState {
  services_hero_eyebrow: string
  services_hero_title: string
  services_hero_description: string
  services_hero_image: string
  services_care_banner_image: string
  services_tags: string
}

const DEFAULTS: SettingsState = {
  services_hero_eyebrow: 'Asset Stewardship & Hospitality',
  services_hero_title: 'Preserving Value,\nElevating Living',
  services_hero_description:
    'At GREYON, asset management extends beyond handover. Through dedicated brokerage, leasing advisory, and precision home health audits, we preserve the architectural integrity and long-term yield of every residence while ensuring an effortless ownership experience.',
  services_hero_image:
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2400&q=85',
  services_care_banner_image:
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2400&q=85',
  services_tags: 'Rental, Cleaning, Laundry, Decoration, Resales',
}

/**
 * PageBannerSettingsForm manages global editorial settings for the Services page:
 * Hero headings, full-bleed hero image, care banner photograph, and keyword chips.
 */
export const PageBannerSettingsForm: React.FC = () => {
  const [form, setForm] = useState<SettingsState>(DEFAULTS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  )

  const loadSettings = async () => {
    setLoading(true)
    setFeedback(null)
    try {
      const data = await fetchAdminSiteSettings()
      setForm({
        services_hero_eyebrow: data.services_hero_eyebrow || DEFAULTS.services_hero_eyebrow,
        services_hero_title: data.services_hero_title || DEFAULTS.services_hero_title,
        services_hero_description:
          data.services_hero_description || DEFAULTS.services_hero_description,
        services_hero_image: data.services_hero_image || DEFAULTS.services_hero_image,
        services_care_banner_image:
          data.services_care_banner_image || DEFAULTS.services_care_banner_image,
        services_tags: data.services_tags || DEFAULTS.services_tags,
      })
    } catch (err: any) {
      console.error('Failed to load site settings:', err)
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to retrieve current services page settings.',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSettings()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)
    try {
      await updateAdminSiteSettings({
        services_hero_eyebrow: form.services_hero_eyebrow.trim(),
        services_hero_title: form.services_hero_title.trim(),
        services_hero_description: form.services_hero_description.trim(),
        services_hero_image: form.services_hero_image.trim(),
        services_care_banner_image: form.services_care_banner_image.trim(),
        services_tags: form.services_tags.trim(),
      })
      setFeedback({
        type: 'success',
        message: 'Services page banner & hero settings successfully saved.',
      })
      setTimeout(() => setFeedback(null), 4000)
    } catch (err: any) {
      console.error('Failed to update site settings:', err)
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to save settings. Please try again.',
      })
    } finally {
      setSaving(false)
    }
  }

  const tagChips = form.services_tags
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)

  if (loading) {
    return (
      <div className="bg-white border border-stone-200/80 p-8 text-center animate-pulse">
        <div className="h-6 w-1/4 bg-stone-200 mx-auto mb-4" />
        <div className="h-4 w-1/2 bg-stone-200 mx-auto" />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-white border border-stone-200/80 p-6 md:p-8">
      {/* Form Section Header */}
      <div className="border-b border-stone-100 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-[#c4a35a] font-medium flex items-center gap-1.5 mb-1">
            <Sliders size={14} />
            Editorial Canvas
          </span>
          <h3 className="font-sans text-xl font-light text-stone-900 tracking-tight">
            Hero Exhibition &amp; Banner Configurations
          </h3>
          <p className="text-xs text-stone-500 font-light mt-0.5">
            Controls top-of-page typography, full-bleed hero photographic backdrop, and the Architectural Home Care banner.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={loadSettings}
          disabled={saving}
          className="rounded-none text-xs border-stone-200 self-start sm:self-auto"
        >
          <RefreshCw size={13} className="mr-1.5" />
          Reset to Remote
        </Button>
      </div>

      {feedback && (
        <div
          className={`p-4 border text-xs flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.type === 'success' ? <Check size={16} /> : null}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* 1. Hero Typography */}
      <div className="space-y-4">
        <h4 className="text-xs uppercase tracking-widest text-stone-700 font-medium border-b border-stone-100 pb-2">
          1. Hero Typography &amp; Narrative
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <div className="md:col-span-4 space-y-1.5">
            <Label className="text-xs text-stone-600 font-medium">Eyebrow Label</Label>
            <Input
              value={form.services_hero_eyebrow}
              onChange={(e) => setForm({ ...form, services_hero_eyebrow: e.target.value })}
              placeholder="e.g. Asset Stewardship & Hospitality"
              className="rounded-none border-stone-200 text-xs focus-visible:ring-1 focus-visible:ring-[#18392f]"
            />
          </div>

          <div className="md:col-span-8 space-y-1.5">
            <Label className="text-xs text-stone-600 font-medium">Hero Display Title</Label>
            <Input
              value={form.services_hero_title}
              onChange={(e) => setForm({ ...form, services_hero_title: e.target.value })}
              placeholder="e.g. Preserving Value,\nElevating Living"
              className="rounded-none border-stone-200 text-xs focus-visible:ring-1 focus-visible:ring-[#18392f]"
            />
            <p className="text-[11px] text-stone-400 font-light">
              Tip: Use \n or line breaks to split lines cleanly.
            </p>
          </div>

          <div className="md:col-span-12 space-y-1.5">
            <Label className="text-xs text-stone-600 font-medium">Hero Mission Description</Label>
            <Textarea
              value={form.services_hero_description}
              onChange={(e) => setForm({ ...form, services_hero_description: e.target.value })}
              rows={3}
              placeholder="Detail GREYON asset management philosophy..."
              className="rounded-none border-stone-200 text-xs focus-visible:ring-1 focus-visible:ring-[#18392f] resize-none"
            />
          </div>
        </div>
      </div>

      {/* 2. Hero Photographic Canvas */}
      <div className="space-y-4 pt-4 border-t border-stone-100">
        <h4 className="text-xs uppercase tracking-widest text-stone-700 font-medium border-b border-stone-100 pb-2 flex items-center gap-2">
          <Image size={14} className="text-[#c4a35a]" />
          2. Full-Bleed Hero Image Canvas
        </h4>

        <ImageUrlField
          label="Hero Image HTTPS URL"
          value={form.services_hero_image}
          onChange={(url) => setForm({ ...form, services_hero_image: url })}
          placeholder="https://images.unsplash.com/..."
          aspectRatio="16/9"
          helpText="Recommended: 2400×1400px or larger high-resolution architectural photograph."
        />
      </div>

      {/* 3. Architectural Home Care Banner */}
      <div className="space-y-4 pt-4 border-t border-stone-100">
        <h4 className="text-xs uppercase tracking-widest text-stone-700 font-medium border-b border-stone-100 pb-2 flex items-center gap-2">
          <Image size={14} className="text-[#c4a35a]" />
          3. Architectural Home Care Section Banner
        </h4>

        <ImageUrlField
          label="Care Banner Image HTTPS URL"
          value={form.services_care_banner_image}
          onChange={(url) => setForm({ ...form, services_care_banner_image: url })}
          placeholder="https://images.unsplash.com/..."
          aspectRatio="24/9"
          helpText="Renders as the panoramic banner between the protocol tabs and details grid. Recommended aspect ~24/9."
        />
      </div>

      {/* 4. Service Keyword Chips */}
      <div className="space-y-4 pt-4 border-t border-stone-100">
        <h4 className="text-xs uppercase tracking-widest text-stone-700 font-medium border-b border-stone-100 pb-2 flex items-center gap-2">
          <Tag size={14} className="text-[#c4a35a]" />
          4. Blueprint Floating Keyword Chips
        </h4>

        <div className="space-y-2">
          <Label className="text-xs text-stone-600 font-medium">
            Comma-Separated Keywords
          </Label>
          <Input
            value={form.services_tags}
            onChange={(e) => setForm({ ...form, services_tags: e.target.value })}
            placeholder="Rental, Cleaning, Laundry, Decoration, Resales"
            className="rounded-none border-stone-200 text-xs focus-visible:ring-1 focus-visible:ring-[#18392f]"
          />
          <p className="text-[11px] text-stone-400 font-light">
            These render as floating dark-bronze pill chips at the bottom-right of the 300vh elevation blueprint.
          </p>

          {/* Live Chips Preview */}
          <div className="pt-2">
            <Label className="text-[11px] text-stone-500 uppercase tracking-widest block mb-2 font-medium">
              Live Chips Preview:
            </Label>
            <div className="flex flex-wrap items-center gap-2 p-3 bg-[#23150d] border border-[#3d2518]">
              {tagChips.length > 0 ? (
                tagChips.map((chip, idx) => (
                  <span
                    key={idx}
                    className="select-none rounded-none bg-[#1a0f09] px-3 py-1 text-[11px] font-mono tracking-widest uppercase text-[#faf8f6] border border-[#3d2518]"
                  >
                    {chip}
                  </span>
                ))
              ) : (
                <span className="text-xs text-stone-500 italic">No tags specified</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Submit Button */}
      <div className="pt-6 border-t border-stone-100 flex items-center justify-end">
        <Button
          type="submit"
          disabled={saving}
          className="rounded-none bg-[#18392f] text-white hover:bg-[#18392f]/90 text-xs uppercase tracking-widest px-8 py-2.5 h-10 shadow-none font-medium cursor-pointer"
        >
          {saving ? (
            <span className="flex items-center gap-2">
              <Sparkles size={14} className="animate-spin" />
              Saving Settings...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Save size={14} />
              Save Page Settings
            </span>
          )}
        </Button>
      </div>
    </form>
  )
}
export default PageBannerSettingsForm
