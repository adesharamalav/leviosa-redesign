import { useState } from 'react'
import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import { Plus } from 'lucide-react'
import { MuiScope } from '@/components/app/shared/MuiScope'
import { Placeholder } from '@/components/app/shared/Placeholder'
import { useLanguage } from '@/context/language/useLanguage'
import { useLoginDialog } from '@/context/login-dialog/useLoginDialog'

/**
 * The questions Support gets most, answered in one line each. MUI Accordion gives the ARIA
 * disclosure wiring (button, aria-expanded, region); it's styled as the site's divider list
 * (like the roles section), not a boxed card. Heading and the staff way out stay beside the
 * list on wide screens.
 */
export function PatientFaq() {
  const { t } = useLanguage()
  const { open } = useLoginDialog()
  const faq = t.patients.faq
  const [expanded, setExpanded] = useState<number | false>(0)

  return (
    <section id="faq" aria-labelledby="faq-title" className="py-20 sm:py-28">
      <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 xl:gap-24">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="faq-title" className="text-4xl text-balance sm:text-5xl">
            {faq.title}
          </h2>
          <p className="mt-4">
            <Placeholder>{faq.placeholder}</Placeholder>
          </p>
          <p className="mt-8 hidden text-ink-muted lg:block">
            {faq.staffPrompt} <StaffLogin onClick={open}>{faq.staffCta}</StaffLogin>
          </p>
        </div>

        <div>
          <MuiScope>
            <div className="border-b border-ink/15">
              {faq.items.map((item, index) => (
                <Accordion
                  key={item.q}
                  disableGutters
                  square
                  elevation={0}
                  expanded={expanded === index}
                  onChange={(_, isExpanded) => setExpanded(isExpanded ? index : false)}
                  className="group/faq border-t border-ink/15 bg-transparent before:hidden"
                >
                  <AccordionSummary
                    expandIcon={
                      <span className="grid size-10 place-items-center rounded-full bg-lavender text-primary transition-colors group-hover/faq:bg-primary-soft">
                        <Plus className="size-5" strokeWidth={2} aria-hidden="true" />
                      </span>
                    }
                    aria-controls={`faq-panel-${index}`}
                    id={`faq-header-${index}`}
                    className="min-h-11 gap-4 px-0 py-3 text-left font-serif text-[22px] leading-snug text-ink transition-colors hover:text-primary sm:text-2xl [&_.MuiAccordionSummary-expandIconWrapper.Mui-expanded]:[transform:rotate(45deg)]"
                  >
                    {item.q}
                  </AccordionSummary>
                  {/* No id here: MUI gives the region wrapper the summary's aria-controls id */}
                  <AccordionDetails className="max-w-[60ch] px-0 pt-0 pb-7 text-lg leading-relaxed text-ink-muted">
                    {item.a}
                  </AccordionDetails>
                </Accordion>
              ))}
            </div>
          </MuiScope>
          <p className="mt-8 text-ink-muted lg:hidden">
            {faq.staffPrompt} <StaffLogin onClick={open}>{faq.staffCta}</StaffLogin>
          </p>
        </div>
      </div>
    </section>
  )
}

function StaffLogin({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
    >
      {children}
    </button>
  )
}
