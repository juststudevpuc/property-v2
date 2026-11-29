import React, { useState, useEffect } from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { AlertCircle, Image as ImageIcon, X } from 'lucide-react'

export interface ImageUrlFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  placeholder?: string
  helpText?: string
  aspectRatio?: '16/9' | '16/10' | '21/9' | '24/9' | '4/3' | '3/4' | '1/1' | 'auto'
  disabled?: boolean
  error?: string
  id?: string
  extraAction?: React.ReactNode
}

/**
 * Reusable Image URL input component with live HTTPS validation & live preview.
 * Strictly adheres to GREYON design system: rounded-none, shadow-none, stone borders.
 */
export const ImageUrlField: React.FC<ImageUrlFieldProps> = ({
  label,
  value,
  onChange,
  required = false,
  placeholder = 'https://...',
  helpText,
  aspectRatio = '16/9',
  disabled = false,
  error,
  id,
  extraAction,
}) => {
  const [loadError, setLoadError] = useState(false)
  const trimmedValue = (value || '').trim()
  const isHttps = trimmedValue.startsWith('https://')

  // Re-evaluate whenever the value changes
  useEffect(() => {
    if (!trimmedValue) {
      setLoadError(false)
    } else if (!isHttps) {
      setLoadError(true)
    } else {
      // Reset error temporarily to allow the image tag to attempt loading
      setLoadError(false)
    }
  }, [trimmedValue, isHttps])

  const showPreviewFailed = Boolean(trimmedValue && (!isHttps || loadError))

  const aspectClass =
    aspectRatio === '16/10'
      ? 'aspect-[16/10]'
      : aspectRatio === '21/9'
      ? 'aspect-[21/9]'
      : aspectRatio === '24/9'
      ? 'aspect-[24/9]'
      : aspectRatio === '4/3'
      ? 'aspect-[4/3]'
      : aspectRatio === '3/4'
      ? 'aspect-[3/4]'
      : aspectRatio === '1/1'
      ? 'aspect-square'
      : aspectRatio === 'auto'
      ? 'aspect-auto max-h-72'
      : 'aspect-[16/9]'

  const inputId = id || label.toLowerCase().replace(/[^a-z0-9]/g, '-')

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label
          htmlFor={inputId}
          className="text-xs uppercase tracking-wider text-stone-600 font-medium flex items-center gap-1.5"
        >
          <ImageIcon size={13} className="text-[#c4a35a]" />
          <span>{label}</span>
          {required && <span className="text-red-500">*</span>}
        </Label>
        {extraAction && <div>{extraAction}</div>}
      </div>

      <Input
        id={inputId}
        type="url"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={`rounded-none text-xs font-mono shadow-none focus-visible:ring-1 ${
          error
            ? 'border-red-400 focus-visible:ring-red-500'
            : 'border-stone-300 focus-visible:ring-[#18392f]'
        }`}
      />

      {helpText && !showPreviewFailed && !error && (
        <p className="text-[11px] text-stone-400 font-light">{helpText}</p>
      )}

      {error && <p className="text-[11px] text-red-600 font-medium">{error}</p>}

      {/* Inline Amber Warning */}
      {showPreviewFailed && (
        <div
          role="alert"
          className="bg-amber-50 border border-amber-200 text-amber-900 text-xs p-2.5 rounded-none shadow-none flex items-center gap-2"
        >
          <AlertCircle size={14} className="text-amber-600 shrink-0" />
          <span>Preview failed — please paste a direct HTTPS image URL.</span>
        </div>
      )}

      {/* Live Image Preview (when a URL is present) */}
      {trimmedValue && (
        <div
          className={`relative w-full ${aspectClass} bg-stone-100 border border-stone-200/90 rounded-none shadow-none overflow-hidden mt-2`}
        >
          {isHttps && (
            <img
              src={trimmedValue}
              alt={`${label} live preview`}
              onLoad={() => setLoadError(false)}
              onError={() => setLoadError(true)}
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                loadError ? 'opacity-0' : 'opacity-100'
              }`}
            />
          )}

          {loadError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-stone-400 bg-stone-50">
              <AlertCircle size={20} className="text-amber-500 mb-1" />
              <span className="text-[11px] uppercase tracking-wider font-mono text-stone-500">
                Image Not Reachable
              </span>
            </div>
          )}

          {/* Clear Button */}
          <button
            type="button"
            onClick={() => onChange('')}
            disabled={disabled}
            className="absolute top-2 right-2 bg-stone-900/80 hover:bg-red-700 text-white px-2 py-0.5 text-[10px] uppercase font-mono tracking-wider transition-colors cursor-pointer rounded-none flex items-center gap-1"
          >
            <X size={10} />
            <span>Clear</span>
          </button>
        </div>
      )}
    </div>
  )
}

export default ImageUrlField
