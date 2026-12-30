import { locales } from '@/data'
import { useLanguage } from '@/context/language/useLanguage'
import { cn } from '@/lib/utils'

/** Toggle buttons (aria-pressed): switching language changes state, it doesn't navigate. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useLanguage()
  return (
    <div role="group" aria-label={t.common.utility.languageLabel} className={cn('flex items-center', className)}>
      {locales.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={locale === code}
          aria-label={t.common.utility.languages[code]}
          onClick={() => setLocale(code)}
          className={cn(
            'min-h-9 min-w-9 rounded-sm px-2 text-sm uppercase transition-colors hover:bg-white/10',
            locale === code
              ? 'font-medium text-white underline decoration-mint decoration-2 underline-offset-4'
              : 'text-white/75',
          )}
        >
          {code}
        </button>
      ))}
    </div>
  )
}
