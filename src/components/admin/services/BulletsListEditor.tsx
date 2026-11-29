import React from 'react'
import { Plus, Trash2, ChevronUp, ChevronDown, ListOrdered } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

/* ─── Types ─────────────────────────────────────────────────── */

interface BulletsListEditorProps {
  bullets: string[]
  onChange: (next: string[]) => void
  max?: number
  disabled?: boolean
}

/**
 * Repeatable bullet points editor for Service items with reordering and removal.
 * Conforms strictly to GREYON design system: rounded-none, shadow-none, stone borders.
 */
export const BulletsListEditor: React.FC<BulletsListEditorProps> = ({
  bullets,
  onChange,
  max = 15,
  disabled = false,
}) => {
  const handleAddBullet = () => {
    if (bullets.length >= max || disabled) return
    onChange([...bullets, ''])
  }

  const handleUpdateBullet = (index: number, val: string) => {
    const next = [...bullets]
    next[index] = val
    onChange(next)
  }

  const handleRemoveBullet = (index: number) => {
    onChange(bullets.filter((_, i) => i !== index))
  }

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= bullets.length) return
    const next = [...bullets]
    const [moved] = next.splice(index, 1)
    next.splice(targetIndex, 0, moved)
    onChange(next)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs uppercase tracking-widest text-stone-500 font-medium flex items-center gap-1.5">
          <ListOrdered size={14} className="text-[#c4a35a]" />
          Key Protocols &amp; Deliverables ({bullets.length}/{max})
        </Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddBullet}
          disabled={disabled || bullets.length >= max}
          className="rounded-none border-stone-200 text-xs tracking-wider uppercase hover:border-[#18392f] hover:text-[#18392f] h-8 px-3"
        >
          <Plus size={13} className="mr-1" />
          Add Protocol
        </Button>
      </div>

      {bullets.length === 0 ? (
        <div className="border border-dashed border-stone-200 p-6 text-center bg-[#faf8f6]">
          <p className="text-xs text-stone-400 font-light mb-2">
            No bullet points configured yet for this protocol.
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleAddBullet}
            disabled={disabled}
            className="rounded-none text-xs text-[#18392f] hover:bg-stone-100"
          >
            + Add First Protocol Item
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {bullets.map((bullet, idx) => (
            <div
              key={idx}
              className="group relative flex items-start gap-2 p-3 bg-white border border-stone-200/80 rounded-none hover:border-stone-300 transition-colors"
            >
              {/* Order index pill */}
              <span className="font-mono text-[11px] font-semibold text-[#c4a35a] bg-[#faf8f6] px-1.5 py-1 border border-stone-200 shrink-0 select-none">
                {String(idx + 1).padStart(2, '0')}
              </span>

              {/* Text Input */}
              <div className="flex-1">
                <Textarea
                  value={bullet}
                  onChange={(e) => handleUpdateBullet(idx, e.target.value)}
                  placeholder={`Detail protocol requirement ${idx + 1}...`}
                  rows={2}
                  disabled={disabled}
                  className="w-full text-xs font-light text-stone-800 leading-relaxed border-stone-200 focus-visible:ring-1 focus-visible:ring-[#18392f] rounded-none shadow-none resize-none"
                />
              </div>

              {/* Control buttons */}
              <div className="flex flex-col gap-1 shrink-0 pt-0.5">
                <button
                  type="button"
                  onClick={() => handleMove(idx, 'up')}
                  disabled={disabled || idx === 0}
                  title="Move Up"
                  className="p-1 text-stone-400 hover:text-stone-700 disabled:opacity-20 disabled:hover:text-stone-400 transition-colors"
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 'down')}
                  disabled={disabled || idx === bullets.length - 1}
                  title="Move Down"
                  className="p-1 text-stone-400 hover:text-stone-700 disabled:opacity-20 disabled:hover:text-stone-400 transition-colors"
                >
                  <ChevronDown size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveBullet(idx)}
                  disabled={disabled}
                  title="Remove Item"
                  className="p-1 text-stone-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
export default BulletsListEditor
