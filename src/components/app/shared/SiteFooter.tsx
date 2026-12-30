import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { useLanguage } from '@/context/language/useLanguage'
import { useLoginDialog } from '@/context/login-dialog/useLoginDialog'
import { Logo } from './Logo'
import { NewsletterForm } from './NewsletterForm'

const footerLink = 'text-white/90 no-underline hover:text-white hover:underline underline-offset-4'

/**
 * Purple footer as on the live site (mission + newsletter), extended with the login,
 * patient and company links that are missing there. Copyright year fixed (live shows 2024).
 */
export function SiteFooter() {
  const { t } = useLanguage()
  const { open } = useLoginDialog()
  const f = t.common.footer

  return (
    <footer className="surface-dark bg-primary pt-16 pb-28 text-[15px] text-white">
      {/* Same canvas as the header (container-wide), so the two logos and right edges line up */}
      <div className="container-wide">
        <div className="grid gap-12 border-b border-white/20 pb-12 lg:grid-cols-2">
          <div className="grid content-start gap-6">
            <Logo label={t.common.nav.homeLabel} inverse />
            <p className="max-w-[460px] leading-relaxed text-white/90">{f.mission}</p>
            <div>
              <Link to="/book-demo" className={buttonVariants({ variant: 'inverse' })}>
                {t.common.nav.bookDemo}
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="grid content-start gap-10 lg:justify-self-end">
            {/* The live footer's five logos, as on leviosa.is (no heading), but named: live alt text is "Company 1–5" */}
            <div>
              <ul className="flex flex-wrap items-center justify-between gap-x-4 gap-y-5 sm:justify-start sm:gap-x-8 lg:gap-x-10">
                {f.partners.items.map((partner) => (
                  <li key={partner.logo}>
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      width={partner.width}
                      height={partner.height}
                      loading="lazy"
                      decoding="async"
                      className="h-8 w-auto sm:h-[42px]"
                    />
                  </li>
                ))}
              </ul>
            </div>
            <div className="max-w-[440px]">
              <h2 className="mb-2 font-serif text-[23px] text-white">{f.newsletter.title}</h2>
              <p className="mb-6 text-white/90">{f.newsletter.body}</p>
              <NewsletterForm />
            </div>
          </div>
        </div>

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {f.columns.map((column, index) => (
            <nav key={column.title} aria-labelledby={`footer-col-${index}`}>
              <h2
                id={`footer-col-${index}`}
                className="mb-4 font-sans text-sm font-medium tracking-wide text-white/75 uppercase"
              >
                {column.title}
              </h2>
              <ul className="grid gap-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.to === '#login' ? (
                      <button type="button" onClick={open} className={footerLink}>
                        {link.label}
                      </button>
                    ) : (
                      <Link to={link.to} className={footerLink}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div>
            <h2 className="mb-4 font-sans text-sm font-medium tracking-wide text-white/75 uppercase">
              {f.contactLabel}
            </h2>
            <ul className="grid gap-2.5">
              <li>
                <a href={`mailto:${f.email}`} className={footerLink}>
                  {f.email}
                </a>
              </li>
              {f.social.map((social) => (
                <li key={social.label}>
                  <a href={social.href} className={footerLink}>
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-4 border-t border-white/20 pt-6 text-sm text-white/80">
          <span>{f.copyright}</span>
        </div>
      </div>
    </footer>
  )
}
