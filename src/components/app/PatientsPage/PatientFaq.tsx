import { useState } from 'react'
import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import { ChevronDown } from 'lucide-react'
import { MuiScope } from '@/components/app/shared/MuiScope'
import { Placeholder } from '@/components/app/shared/Placeholder'
import { useLanguage } from '@/context/language/useLanguage'

/** MUI Accordion gives the ARIA disclosure wiring (button, aria-expanded, region) out of the box. */
export function PatientFaq() {
  const { t } = useLanguage()
  const faq = t.patients.faq
  const [expanded, setExpanded] = useState<number | false>(0)

  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-lavender py-20">
      <div className="container-page max-w-[800px]">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <h2 id="faq-title" className="text-3xl font-bold">
            {faq.title}
          </h2>
          <Placeholder>{faq.placeholder}</Placeholder>
        </div>
        <MuiScope>
          <div className="overflow-hidden rounded-lg bg-white shadow-card">
            {faq.items.map((item, index) => (
              <Accordion
                key={item.q}
                disableGutters
                square
                expanded={expanded === index}
                onChange={(_, isExpanded) => setExpanded(isExpanded ? index : false)}
                className="border-b border-border before:hidden last:border-b-0"
              >
                <AccordionSummary
                  expandIcon={<ChevronDown className="size-5 text-ink-muted" aria-hidden="true" />}
                  aria-controls={`faq-panel-${index}`}
                  id={`faq-header-${index}`}
                  className="min-h-16 px-6 text-left font-serif text-xl hover:bg-lavender"
                >
                  {item.q}
                </AccordionSummary>
                <AccordionDetails id={`faq-panel-${index}`} className="px-6 pt-0 pb-6 text-ink-muted">
                  {item.a}
                </AccordionDetails>
              </Accordion>
            ))}
          </div>
        </MuiScope>
      </div>
    </section>
  )
}
