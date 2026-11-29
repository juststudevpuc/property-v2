import React, { useState, useEffect, useCallback } from 'react'
import {
  SlidersHorizontal,
  RefreshCw,
  ExternalLink,
  Briefcase,
  MessageSquareQuote,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { fetchAdminSiteSettings, updateAdminSiteSettings } from '@/lib/api'
import {
  SITE_SETTING_KEYS,
  parseBooleanSetting,
  useSiteSettings,
  type PageVisibilityKey,
} from '@/context/SiteSettingsContext'

interface PageModuleConfig {
  key: PageVisibilityKey
  title: string
  routePath: string
  description: string
  icon: React.ReactNode
}

const PAGE_MODULES: PageModuleConfig[] = [
  {
    key: SITE_SETTING_KEYS.CAREERS_ENABLED,
    title: 'Careers & Opportunities Page',
    routePath: '/careers',
    description:
      'Controls public visibility of the Careers page, open positions ledger, and navigation links in the header and footer.',
    icon: <Briefcase className="w-4 h-4 text-[#c4a35a]" />,
  },
  {
    key: SITE_SETTING_KEYS.FEEDBACK_ENABLED,
    title: 'Guest Feedback & Reflections Page',
    routePath: '/feedback',
    description:
      'Controls public visibility of the Guest Feedback submission page, curated reflections archive, and navigation links.',
    icon: <MessageSquareQuote className="w-4 h-4 text-[#c4a35a]" />,
  },
]

export default function SiteSettingsPage() {
  const { refreshSettings } = useSiteSettings()

  const [visibilityState, setVisibilityState] = useState<
    Record<PageVisibilityKey, boolean>
  >({
    [SITE_SETTING_KEYS.CAREERS_ENABLED]: true,
    [SITE_SETTING_KEYS.FEEDBACK_ENABLED]: true,
  })
  const [loading, setLoading] = useState<boolean>(true)
  const [savingKey, setSavingKey] = useState<PageVisibilityKey | null>(null)
  const [notice, setNotice] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const loadSettings = useCallback(async () => {
    setLoading(true)
    setNotice(null)
    try {
      const data = await fetchAdminSiteSettings()
      setVisibilityState({
        [SITE_SETTING_KEYS.CAREERS_ENABLED]: parseBooleanSetting(
          data[SITE_SETTING_KEYS.CAREERS_ENABLED],
          true
        ),
        [SITE_SETTING_KEYS.FEEDBACK_ENABLED]: parseBooleanSetting(
          data[SITE_SETTING_KEYS.FEEDBACK_ENABLED],
          true
        ),
      })
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to load page visibility settings.'
      setNotice({ type: 'error', message })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  const handleToggleModule = async (
    module: PageModuleConfig,
    nextChecked: boolean
  ) => {
    const previousValue = visibilityState[module.key]

    // Optimistic update
    setVisibilityState((prev) => ({ ...prev, [module.key]: nextChecked }))
    setSavingKey(module.key)
    setNotice(null)

    try {
      await updateAdminSiteSettings({
        [module.key]: nextChecked ? '1' : '0',
      })
      await refreshSettings()
      setNotice({
        type: 'success',
        message: `${module.title} is now ${nextChecked ? 'Active' : 'Deactivated'}.`,
      })
    } catch (err) {
      // Rollback on failure
      setVisibilityState((prev) => ({ ...prev, [module.key]: previousValue }))
      const message =
        err instanceof Error
          ? err.message
          : `Failed to update ${module.title}.`
      setNotice({ type: 'error', message })
    } finally {
      setSavingKey(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#faf8f6] text-stone-900 pb-20 select-none">
      {/* ── Page Header ───────────────────────────────────────── */}
      <header className="border-b border-stone-200/80 bg-white px-6 sm:px-10 py-8">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#c4a35a] font-semibold flex items-center gap-2 mb-1">
              <SlidersHorizontal size={13} />
              Site Configuration &amp; Access
            </span>
            <h1 className="font-sans text-3xl sm:text-4xl font-light text-stone-900 tracking-tight">
              Page Visibility Controls
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 font-light mt-1 max-w-xl">
              Activate or deactivate optional public website modules. Deactivated pages are automatically hidden from navigation menus and blocked from direct URL access.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadSettings}
            disabled={loading || savingKey !== null}
            className="rounded-none text-xs border-stone-200 self-start md:self-auto cursor-pointer"
          >
            <RefreshCw
              size={13}
              className={`mr-1.5 ${loading ? 'animate-spin' : ''}`}
            />
            Refresh Status
          </Button>
        </div>
      </header>

      {/* ── Main Content ──────────────────────────────────────── */}
      <main className="max-w-[1440px] mx-auto px-6 sm:px-10 py-8 space-y-6">
        {/* Status Banner */}
        {notice && (
          <div
            className={`p-4 border text-xs flex items-center justify-between gap-3 ${
              notice.type === 'success'
                ? 'bg-emerald-50/90 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {notice.type === 'success' ? (
                <CheckCircle2 size={15} className="text-emerald-700 shrink-0" />
              ) : (
                <AlertCircle size={15} className="text-red-600 shrink-0" />
              )}
              <span>{notice.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-[11px] font-mono uppercase tracking-wider opacity-70 hover:opacity-100 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Module Control Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {PAGE_MODULES.map((module) => {
            const isEnabled = visibilityState[module.key]
            const isSaving = savingKey === module.key

            return (
              <section
                key={module.key}
                className="bg-white border border-stone-200/80 p-6 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  {/* Top Meta Row */}
                  <div className="flex items-center justify-between gap-3 border-b border-stone-100 pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-[#faf8f6] border border-stone-200/80 flex items-center justify-center">
                        {module.icon}
                      </div>
                      <div>
                        <span className="font-mono text-[11px] uppercase tracking-widest text-stone-400 block">
                          Public Route: {module.routePath}
                        </span>
                      </div>
                    </div>

                    <Badge
                      variant={isEnabled ? 'emerald' : 'secondary'}
                      className="text-[10px] uppercase font-mono tracking-wider py-0.5"
                    >
                      {isEnabled ? 'Active' : 'Deactivated'}
                    </Badge>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-1.5">
                    <h2 className="font-sans text-lg font-medium text-stone-900">
                      {module.title}
                    </h2>
                    <p className="text-xs text-stone-500 font-light leading-relaxed">
                      {module.description}
                    </p>
                  </div>
                </div>

                {/* Bottom Toggle Bar */}
                <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Switch
                      id={`switch-${module.key}`}
                      checked={isEnabled}
                      disabled={loading || isSaving}
                      onCheckedChange={(checked) =>
                        handleToggleModule(module, checked)
                      }
                      className="data-[state=checked]:bg-[#18392f] cursor-pointer"
                    />
                    <Label
                      htmlFor={`switch-${module.key}`}
                      className="text-xs font-mono uppercase tracking-wider text-stone-700 cursor-pointer flex items-center gap-2"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 size={12} className="animate-spin text-[#c4a35a]" />
                          <span>Updating...</span>
                        </>
                      ) : isEnabled ? (
                        'Visible on Website'
                      ) : (
                        'Hidden from Website'
                      )}
                    </Label>
                  </div>

                  {isEnabled && (
                    <a
                      href={module.routePath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-stone-500 hover:text-[#18392f] transition-colors"
                    >
                      <span>Preview</span>
                      <ExternalLink size={11} />
                    </a>
                  )}
                </div>
              </section>
            )
          })}
        </div>
      </main>
    </div>
  )
}