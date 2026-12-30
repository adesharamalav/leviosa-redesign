import { useLanguage } from '@/context/language/useLanguage'
import { useDemoRequest } from '@/context/demo-request/useDemoRequest'
import type { DemoField } from '@/types/demoRequest'

/** Translates a field's visible error code into the active language. */
export function useDemoErrorText() {
  const { visibleError } = useDemoRequest()
  const { t } = useLanguage()
  return (field: DemoField) => {
    const code = visibleError(field)
    return code ? t.demo.errors[code] : undefined
  }
}
