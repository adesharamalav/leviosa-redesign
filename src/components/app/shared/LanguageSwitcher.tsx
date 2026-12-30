import { useId } from 'react'
import { loadLocale, locales } from '@/data'
import { useLanguage } from '@/context/language/useLanguage'
import { cn } from '@/lib/utils'

/**
 * IS/EN toggle buttons (aria-pressed): switching language changes state, it doesn't navigate.
 * Sits in the white header, so the active language is purple and underlined.
 * `showLabel` shows the group's name ("Tungumál"), as in the mobile menu.
 */
export function LanguageSwitcher({ className, showLabel = false }: { className?: string; showLabel?: boolean }) {
  const { locale, setLocale, t } = useLanguage()
  const labelId = useId()

  return (
    <div role="group" aria-labelledby={labelId} className={cn('flex items-center gap-0.5', className)}>
      <span id={labelId} className={showLabel ? 'mr-auto text-[15px] font-medium text-ink' : 'sr-only'}>
        {t.common.nav.languageLabel}
      </span>
      {locales.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={locale === code}
          aria-label={t.common.nav.languages[code]}
          onClick={() => setLocale(code)}
          // Fetch the other language's copy on intent, so the switch is instant
          onPointerEnter={() => void loadLocale(code).catch(() => undefined)}
          onFocus={() => void loadLocale(code).catch(() => undefined)}
          className={cn(
            'min-h-9 min-w-9 rounded-full px-2 text-sm font-medium uppercase transition-colors hover:bg-primary-soft hover:text-primary',
            locale === code ? 'text-primary underline decoration-2 underline-offset-4' : 'text-ink-muted',
          )}
        >
          {code}
        </button>
      ))}
    </div>
  )
}
