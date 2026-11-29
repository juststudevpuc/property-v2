import React from 'react'
import { Plus, Trash2, ChevronUp, ChevronDown, Hash } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ProjectKeyStat } from '@/lib/api'

interface KeyStatsEditorProps {
  stats: ProjectKeyStat[]
  onChange: (stats: ProjectKeyStat[]) => void
}

/**
 * KeyStatsEditor
 * ─────────────────────────────────────────────────────────────
 * Repeatable key architectural proportions/stats editor.
 * Manages parent-to-child array immutability with Add, Remove,
 * Move Up, and Move Down capabilities.
 */
export default function KeyStatsEditor({ stats, onChange }: KeyStatsEditorProps) {
  const handleAdd = () => {
    onChange([...stats, { value: '', label: '' }])
  }

  const handleUpdate = (index: number, field: keyof ProjectKeyStat, value: string) => {
    const next = stats.map((item, idx) => {
      if (idx !== index) return item
      return { ...item, [field]: value }
    })
    onChange(next)
  }

  const handleRemove = (index: number) => {
    onChange(stats.filter((_, idx) => idx !== index))
  }

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= stats.length) return
    const next = [...stats]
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
            Key Architectural Proportions & Stats
          </Label>
          <p className="text-[11px] text-stone-400 font-light mt-0.5">
            Key numbers showcased alongside the spatial philosophy (e.g., 9 Residences, 1,223 Sq.m.).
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
          Add Stat
        </Button>
      </div>

      {stats.length === 0 ? (
        <div className="p-6 border border-dashed border-stone-300/80 bg-stone-50/50 text-center rounded-none">
          <Hash className="w-5 h-5 mx-auto text-stone-300 mb-1.5" />
          <p className="text-xs text-stone-500 font-light">No key stats added yet.</p>
          <button
            type="button"
            onClick={handleAdd}
            className="mt-2 text-[11px] uppercase tracking-wider text-[#9b7b34] hover:underline font-medium cursor-pointer"
          >
            + Add First Proportion Stat
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {stats.map((item, idx) => (
            <div
              key={idx}
              className="bg-white border border-stone-200/80 p-3 rounded-none space-y-2 relative"
            >
              <div className="flex items-center justify-between pb-1.5 border-b border-stone-100">
                <span className="text-[10px] uppercase tracking-[0.16em] font-medium text-stone-500">
                  Stat #{idx + 1}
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
                    disabled={idx === stats.length - 1}
                    onClick={() => handleMove(idx, 'down')}
                    title="Move Down"
                    className="p-1 border border-stone-200 rounded-none text-stone-500 hover:text-stone-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    title="Remove Stat"
                    className="p-1 border border-stone-200 rounded-none text-stone-500 hover:text-red-700 cursor-pointer ml-1"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-[9px] uppercase tracking-wider text-stone-500 block mb-1">
                    Value / Metric
                  </Label>
                  <Input
                    type="text"
                    value={item.value}
                    onChange={(e) => handleUpdate(idx, 'value', e.target.value)}
                    placeholder="e.g. 733 - 1,223"
                    className="rounded-none border-stone-300 text-xs focus-visible:border-stone-900"
                  />
                </div>
                <div>
                  <Label className="text-[9px] uppercase tracking-wider text-stone-500 block mb-1">
                    Label / Description
                  </Label>
                  <Input
                    type="text"
                    value={item.label}
                    onChange={(e) => handleUpdate(idx, 'label', e.target.value)}
                    placeholder="e.g. Sq.m Usable Area"
                    className="rounded-none border-stone-300 text-xs focus-visible:border-stone-900"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
