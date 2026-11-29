import React from 'react'
import { Plus, Trash2, ChevronUp, ChevronDown, Sparkles, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ProjectAmenity } from '@/lib/api'

interface AmenitiesEditorProps {
  amenities: ProjectAmenity[]
  onChange: (amenities: ProjectAmenity[]) => void
}

/**
 * AmenitiesEditor
 * ─────────────────────────────────────────────────────────────
 * Repeatable curated amenities editor with direct photo URLs.
 * In public pages and previews, each amenity's photo displays
 * interactively when selected by the visitor.
 */
export default function AmenitiesEditor({ amenities, onChange }: AmenitiesEditorProps) {
  const handleAdd = () => {
    onChange([...amenities, { name: '', image: '' }])
  }

  const handleUpdate = (index: number, field: keyof ProjectAmenity, value: string) => {
    const next = amenities.map((item, idx) => {
      if (idx !== index) return item
      return { ...item, [field]: value }
    })
    onChange(next)
  }

  const handleRemove = (index: number) => {
    onChange(amenities.filter((_, idx) => idx !== index))
  }

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= amenities.length) return
    const next = [...amenities]
    const temp = next[index]
    next[index] = next[targetIndex]
    next[targetIndex] = temp
    onChange(next)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-stone-200/80">
        <div>
          <Label className="text-xs uppercase tracking-[0.2em] text-stone-700 font-medium">
            Curated Amenities & Facilities
          </Label>
          <p className="text-[11px] text-stone-400 font-light mt-0.5">
            Add signature wellness and luxury facilities with corresponding photo views.
          </p>
        </div>
        <Button
          type="button"
          onClick={handleAdd}
          variant="outline"
          size="sm"
          className="rounded-none border-stone-300 hover:border-stone-900 text-stone-800 text-[10px] uppercase tracking-wider font-medium"
        >
          <Plus className="w-3 h-3 text-[#c4a35a] mr-1" />
          Add Amenity
        </Button>
      </div>

      {amenities.length === 0 ? (
        <div className="p-6 border border-dashed border-stone-300/80 bg-stone-50/50 text-center rounded-none">
          <Sparkles className="w-5 h-5 mx-auto text-stone-300 mb-1.5" />
          <p className="text-xs text-stone-500 font-light">No curated amenities added yet.</p>
          <button
            type="button"
            onClick={handleAdd}
            className="mt-2 text-[11px] uppercase tracking-wider text-[#9b7b34] hover:underline font-medium cursor-pointer"
          >
            + Add First Amenity (e.g. Saltwater Lap Pool)
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {amenities.map((item, idx) => (
            <div
              key={idx}
              className="bg-white border border-stone-200/80 p-3 rounded-none space-y-3"
            >
              {/* Header row */}
              <div className="flex items-center justify-between pb-1.5 border-b border-stone-100">
                <span className="text-[10px] uppercase tracking-[0.16em] font-medium text-stone-500">
                  Amenity #{idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, 'up')}
                    title="Move Up"
                    className="p-1 border border-stone-200 rounded-none text-stone-500 hover:text-stone-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === amenities.length - 1}
                    onClick={() => handleMove(idx, 'down')}
                    title="Move Down"
                    className="p-1 border border-stone-200 rounded-none text-stone-500 hover:text-stone-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    title="Remove Amenity"
                    className="p-1 border border-stone-200 rounded-none text-stone-500 hover:text-red-700 cursor-pointer ml-1"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Form inputs + small thumbnail */}
              <div className="flex gap-3 items-start">
                <div className="relative aspect-[16/10] w-24 shrink-0 bg-stone-100 border border-stone-200 rounded-none overflow-hidden flex items-center justify-center">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        ;(e.target as HTMLElement).style.display = 'none'
                      }}
                    />
                  ) : (
                    <ImageIcon className="w-4 h-4 text-stone-300" />
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  <div>
                    <Label className="text-[9px] uppercase tracking-wider text-stone-500 block mb-0.5">
                      Amenity Name *
                    </Label>
                    <Input
                      type="text"
                      value={item.name}
                      onChange={(e) => handleUpdate(idx, 'name', e.target.value)}
                      placeholder="e.g. Private Saltwater Lap Pool"
                      className="rounded-none border-stone-300 text-xs h-7 px-2"
                    />
                  </div>
                  <div>
                    <Label className="text-[9px] uppercase tracking-wider text-stone-500 block mb-0.5">
                      Photo View URL
                    </Label>
                    <Input
                      type="url"
                      value={item.image}
                      onChange={(e) => handleUpdate(idx, 'image', e.target.value)}
                      placeholder="https://..."
                      className="rounded-none border-stone-300 text-[11px] h-7 px-2"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
