import React from 'react'
import { Plus, Trash2, ChevronUp, ChevronDown, Home, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ProjectHouseType, ProjectHouseSpecs } from '@/lib/api'

interface HouseTypesEditorProps {
  houseTypes: ProjectHouseType[]
  onChange: (houseTypes: ProjectHouseType[]) => void
}

const DEFAULT_SPECS: ProjectHouseSpecs = {
  landArea: '',
  usableArea: '',
  bedroom: '',
  bathroom: '',
  powderRoom: '',
  parking: '',
}

/**
 * HouseTypesEditor
 * ─────────────────────────────────────────────────────────────
 * Repeatable house types / typologies editor.
 * Manages parent-to-child array immutability with Add, Remove,
 * Move Up/Down, and deep spec updates for the 6 core metrics.
 */
export default function HouseTypesEditor({ houseTypes, onChange }: HouseTypesEditorProps) {
  const handleAdd = () => {
    onChange([
      ...houseTypes,
      {
        name: '',
        subtitle: '',
        image: '',
        specs: { ...DEFAULT_SPECS },
      },
    ])
  }

  const handleUpdate = (index: number, field: keyof ProjectHouseType, value: any) => {
    const next = houseTypes.map((item, idx) => {
      if (idx !== index) return item
      return { ...item, [field]: value }
    })
    onChange(next)
  }

  const handleSpecUpdate = (
    index: number,
    specKey: keyof ProjectHouseSpecs,
    value: string
  ) => {
    const next = houseTypes.map((item, idx) => {
      if (idx !== index) return item
      return {
        ...item,
        specs: {
          ...(item.specs || DEFAULT_SPECS),
          [specKey]: value,
        },
      }
    })
    onChange(next)
  }

  const handleRemove = (index: number) => {
    onChange(houseTypes.filter((_, idx) => idx !== index))
  }

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= houseTypes.length) return
    const next = [...houseTypes]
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
            Residence Typologies & Plans
          </Label>
          <p className="text-[11px] text-stone-400 font-light mt-0.5">
            Configure estate models, villas, or floor types with bespoke spatial specifications.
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
          Add Typology
        </Button>
      </div>

      {houseTypes.length === 0 ? (
        <div className="p-8 border border-dashed border-stone-300/80 bg-stone-50/50 text-center rounded-none">
          <Home className="w-6 h-6 mx-auto text-stone-300 mb-2" />
          <p className="text-xs text-stone-500 font-light">No residence typologies added yet.</p>
          <button
            type="button"
            onClick={handleAdd}
            className="mt-2 text-[11px] uppercase tracking-wider text-[#9b7b34] hover:underline font-medium cursor-pointer"
          >
            + Add First Typology (e.g. Serein, Villa Elayne)
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {houseTypes.map((item, idx) => {
            const specs = item.specs || DEFAULT_SPECS

            return (
              <div
                key={idx}
                className="bg-white border border-stone-200/80 p-4 rounded-none space-y-4"
              >
                {/* Header Row */}
                <div className="flex items-center justify-between pb-2 border-b border-stone-200/60">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-stone-700 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-[#c4a35a] inline-block" />
                    Typology #{idx + 1} {item.name ? `— ${item.name}` : ''}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, 'up')}
                      title="Move Up"
                      className="p-1 border border-stone-200 rounded-none text-stone-500 hover:text-stone-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === houseTypes.length - 1}
                      onClick={() => handleMove(idx, 'down')}
                      title="Move Down"
                      className="p-1 border border-stone-200 rounded-none text-stone-500 hover:text-stone-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(idx)}
                      title="Remove Typology"
                      className="p-1 border border-stone-200 rounded-none text-stone-500 hover:text-red-700 cursor-pointer ml-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Identity & Visual Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-8 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <Label className="text-[10px] uppercase tracking-wider text-stone-500 block mb-1">
                          Typology Name *
                        </Label>
                        <Input
                          type="text"
                          value={item.name}
                          onChange={(e) => handleUpdate(idx, 'name', e.target.value)}
                          placeholder="e.g. Serein"
                          className="rounded-none border-stone-300 text-xs focus-visible:border-stone-900"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px] uppercase tracking-wider text-stone-500 block mb-1">
                          Subtitle / Classification
                        </Label>
                        <Input
                          type="text"
                          value={item.subtitle || ''}
                          onChange={(e) => handleUpdate(idx, 'subtitle', e.target.value)}
                          placeholder="e.g. The Grand Estate"
                          className="rounded-none border-stone-300 text-xs focus-visible:border-stone-900"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-[10px] uppercase tracking-wider text-stone-500 block mb-1">
                        Perspective or Floorplan Image URL
                      </Label>
                      <Input
                        type="url"
                        value={item.image || ''}
                        onChange={(e) => handleUpdate(idx, 'image', e.target.value)}
                        placeholder="https://..."
                        className="rounded-none border-stone-300 text-xs focus-visible:border-stone-900"
                      />
                    </div>
                  </div>

                  {/* Thumbnail Live Preview */}
                  <div className="md:col-span-4">
                    <Label className="text-[10px] uppercase tracking-wider text-stone-500 block mb-1">
                      Visual Preview
                    </Label>
                    <div className="relative aspect-[16/10] w-full bg-stone-100 border border-stone-200 rounded-none overflow-hidden flex items-center justify-center">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name || 'Typology'}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            ;(e.target as HTMLElement).style.display = 'none'
                          }}
                        />
                      ) : (
                        <div className="text-center p-3 text-stone-400">
                          <ImageIcon className="w-5 h-5 mx-auto mb-1 opacity-40" />
                          <span className="text-[9px] uppercase tracking-wider block">No image URL</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 6 Architectural Specs */}
                <div className="bg-stone-50/70 border border-stone-200/60 p-3 rounded-none space-y-2">
                  <span className="text-[9px] uppercase tracking-[0.2em] font-medium text-stone-600 block">
                    6 Standard Architectural Specifications
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                    <div>
                      <Label className="text-[8px] uppercase tracking-wider text-stone-400 block mb-0.5">
                        Land Area
                      </Label>
                      <Input
                        type="text"
                        value={specs.landArea}
                        onChange={(e) => handleSpecUpdate(idx, 'landArea', e.target.value)}
                        placeholder="156.4 sq.wa"
                        className="rounded-none border-stone-300 text-[11px] h-7 px-2"
                      />
                    </div>
                    <div>
                      <Label className="text-[8px] uppercase tracking-wider text-stone-400 block mb-0.5">
                        Usable Area
                      </Label>
                      <Input
                        type="text"
                        value={specs.usableArea}
                        onChange={(e) => handleSpecUpdate(idx, 'usableArea', e.target.value)}
                        placeholder="1,223 sq.m."
                        className="rounded-none border-stone-300 text-[11px] h-7 px-2"
                      />
                    </div>
                    <div>
                      <Label className="text-[8px] uppercase tracking-wider text-stone-400 block mb-0.5">
                        Bedroom
                      </Label>
                      <Input
                        type="text"
                        value={specs.bedroom}
                        onChange={(e) => handleSpecUpdate(idx, 'bedroom', e.target.value)}
                        placeholder="5 Bedrooms"
                        className="rounded-none border-stone-300 text-[11px] h-7 px-2"
                      />
                    </div>
                    <div>
                      <Label className="text-[8px] uppercase tracking-wider text-stone-400 block mb-0.5">
                        Bathroom
                      </Label>
                      <Input
                        type="text"
                        value={specs.bathroom}
                        onChange={(e) => handleSpecUpdate(idx, 'bathroom', e.target.value)}
                        placeholder="6 Bathrooms"
                        className="rounded-none border-stone-300 text-[11px] h-7 px-2"
                      />
                    </div>
                    <div>
                      <Label className="text-[8px] uppercase tracking-wider text-stone-400 block mb-0.5">
                        Powder Room
                      </Label>
                      <Input
                        type="text"
                        value={specs.powderRoom}
                        onChange={(e) => handleSpecUpdate(idx, 'powderRoom', e.target.value)}
                        placeholder="2 Rooms"
                        className="rounded-none border-stone-300 text-[11px] h-7 px-2"
                      />
                    </div>
                    <div>
                      <Label className="text-[8px] uppercase tracking-wider text-stone-400 block mb-0.5">
                        Parking
                      </Label>
                      <Input
                        type="text"
                        value={specs.parking}
                        onChange={(e) => handleSpecUpdate(idx, 'parking', e.target.value)}
                        placeholder="6 Bays"
                        className="rounded-none border-stone-300 text-[11px] h-7 px-2"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
