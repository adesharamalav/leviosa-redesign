import { useEffect } from 'react'

/** Each route sets a unique <title> (WCAG 2.4.2 Page Titled). */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title
  }, [title])
}
