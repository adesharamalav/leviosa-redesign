import { Link, useLocation } from 'react-router'
import { buttonVariants } from '@/components/ui/button'
import { useLanguage } from '@/context/language/useLanguage'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

/** Pages in the proposed sitemap that aren't built yet land here, rather than on a blank 404 like the current site. */
export default function NotFoundPage() {
  const { t } = useLanguage()
  const { pathname } = useLocation()
  const nf = t.common.notFound
  useDocumentTitle(`${nf.title} | Leviosa`)

  return (
    <section aria-labelledby="nf-title" className="container-page max-w-[720px] py-24">
      <p className="mb-3 font-mono text-sm text-ink-muted">{pathname}</p>
      <h1 id="nf-title" className="mb-4 text-4xl font-bold">
        {nf.title}
      </h1>
      <p className="mb-8 text-lg text-ink-muted">{nf.body}</p>
      <Link to="/" className={buttonVariants()}>
        {nf.home}
      </Link>
    </section>
  )
}
