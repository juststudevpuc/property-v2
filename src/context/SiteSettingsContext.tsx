import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react'
import { fetchPublicSiteSettings } from '@/lib/api'

export const SITE_SETTING_KEYS = {
  CAREERS_ENABLED: 'page_careers_enabled',
  FEEDBACK_ENABLED: 'page_feedback_enabled',
} as const

export type PageVisibilityKey =
  (typeof SITE_SETTING_KEYS)[keyof typeof SITE_SETTING_KEYS]

export function parseBooleanSetting(
  raw: string | null | undefined,
  defaultValue = true
): boolean {
  if (raw === undefined || raw === null || raw.trim() === '') {
    return defaultValue
  }
  const normalized = raw.trim().toLowerCase()
  if (['0', 'false', 'off', 'no'].includes(normalized)) {
    return false
  }
  return true
}

interface SiteSettingsContextValue {
  settings: Record<string, string | null>
  loading: boolean
  isCareersEnabled: boolean
  isFeedbackEnabled: boolean
  refreshSettings: () => Promise<void>
}

const SiteSettingsContext = createContext<SiteSettingsContextValue | undefined>(
  undefined
)

export const SiteSettingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [settings, setSettings] = useState<Record<string, string | null>>({})
  const [loading, setLoading] = useState<boolean>(true)

  const refreshSettings = useCallback(async () => {
    try {
      const data = await fetchPublicSiteSettings()
      setSettings(data)
    } catch (err) {
      console.error('Failed to load public site settings:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshSettings()
  }, [refreshSettings])

  const value = useMemo<SiteSettingsContextValue>(
    () => ({
      settings,
      loading,
      isCareersEnabled: parseBooleanSetting(
        settings[SITE_SETTING_KEYS.CAREERS_ENABLED],
        true
      ),
      isFeedbackEnabled: parseBooleanSetting(
        settings[SITE_SETTING_KEYS.FEEDBACK_ENABLED],
        true
      ),
      refreshSettings,
    }),
    [settings, loading, refreshSettings]
  )

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  )
}

export function useSiteSettings(): SiteSettingsContextValue {
  const ctx = useContext(SiteSettingsContext)
  if (!ctx) {
    throw new Error('useSiteSettings must be used within a SiteSettingsProvider')
  }
  return ctx
}