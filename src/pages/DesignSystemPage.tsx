import { ColorTokens } from '@/components/app/DesignSystemPage/ColorTokens'
import {
  ButtonShowcase,
  FeedbackShowcase,
  FormShowcase,
  MotionShowcase,
} from '@/components/app/DesignSystemPage/ComponentShowcase'
import { DsSection } from '@/components/app/DesignSystemPage/DsSection'
import { SpacingScale, TypographyScale } from '@/components/app/DesignSystemPage/FoundationScales'
import { Eyebrow } from '@/components/app/shared/SectionHeading'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const sections = [
  { id: 'colours', title: 'Colour' },
  { id: 'typography', title: 'Typography' },
  { id: 'spacing', title: 'Spacing and shape' },
  { id: 'buttons', title: 'Buttons' },
  { id: 'forms', title: 'Form controls' },
  { id: 'feedback', title: 'Feedback and content' },
  { id: 'motion', title: 'Motion' },
  { id: 'a11y', title: 'Accessibility rules' },
]

const principles = [
  [
    'Evolve, do not replace',
    'Colours, fonts, pill buttons, scribble highlights and line-art come from the live leviosa.is, so existing brand recognition carries over.',
  ],
  [
    'Fast on old hardware',
    'No video, no blur, no carousel library, route-level code splitting, GPU-only animation, 4 font files with swap.',
  ],
  [
    'Accessible by default',
    'Every token pair is AA-checked, every control is keyboard-operable with a visible focus ring.',
  ],
  ['Honest content', 'Unverified claims are never shown. Placeholders are always visibly marked.'],
]

/**
 * Design system reference (developer-facing, so in English). Everything shown is the real
 * component used on the site, not a copy, so this page can't drift from production.
 */
export default function DesignSystemPage() {
  useDocumentTitle('Design system | Leviosa')

  return (
    <div className="container-page grid gap-10 py-12 lg:grid-cols-[200px_1fr]">
      <nav aria-label="Design system sections" className="hidden lg:block">
        <ul className="sticky top-28 grid gap-1 text-sm">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="block rounded-sm px-2 py-1.5 text-ink-muted no-underline hover:bg-surface-alt hover:text-ink"
              >
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="min-w-0">
        <header className="border-b border-border pb-10">
          <Eyebrow>Hönnunarkerfi</Eyebrow>
          <h1 className="mb-4 text-4xl font-bold">Leviosa design system</h1>
          <p className="max-w-[70ch] text-lg text-ink-muted">
            Tokens live in <code>src/index.css</code> (Tailwind <code>@theme</code>) and{' '}
            <code>src/theme/tokens.ts</code> (MUI theme, this page). Primitives are in <code>components/ui</code>{' '}
            (shadcn/ui conventions). Site-specific components are in <code>components/app/shared</code>.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {principles.map(([title, body], index) => (
              <li key={index} className="rounded-md bg-surface-alt p-4">
                <p className="font-semibold">{title}</p>
                <p className="text-sm text-ink-muted">{body}</p>
              </li>
            ))}
          </ul>
        </header>

        <DsSection
          id="colours"
          title="Colour"
          description="Retained from the live site: brand purple #4E00DD (8.9:1 on white) for headings and actions, ink #1E143C for text, lavender #FAF7FE for surfaces, and mint, cyan and peach for the scribble highlights. Additions (marked 'derived') fix gaps for WCAG: a muted text colour that passes AA on lavender, and a 3:1 input border."
        >
          <ColorTokens />
        </DsSection>
        <DsSection
          id="typography"
          title="Typography"
          description="Le Monde (serif, regular) for headings in brand purple, FF Mark Pro (Book/Medium) for text. Same faces as leviosa.is."
        >
          <TypographyScale />
        </DsSection>
        <DsSection id="spacing" title="Spacing and shape">
          <SpacingScale />
        </DsSection>
        <DsSection
          id="buttons"
          title="Buttons"
          description="The live site's 88px pill buttons, as variants via class-variance-authority. One primary (filled purple) action per view."
        >
          <ButtonShowcase />
        </DsSection>
        <DsSection
          id="forms"
          title="Form controls"
          description="Every control renders through FormField, so labels, hints, errors and ARIA wiring are identical everywhere."
        >
          <FormShowcase />
        </DsSection>
        <DsSection id="feedback" title="Feedback and content">
          <FeedbackShowcase />
        </DsSection>
        <DsSection
          id="motion"
          title="Motion"
          description="Framer Motion with LazyMotion (domAnimation features only). Motion supports understanding; it never decorates."
        >
          <MotionShowcase />
        </DsSection>
        <DsSection id="a11y" title="Accessibility rules (WCAG 2.2 AA)">
          <ul className="grid list-disc gap-2 pl-5 text-[0.9375rem]">
            <li>Skip link, landmarks, one h1 per page, a unique document title per route.</li>
            <li>
              Focus moves to &lt;main&gt; on route change, to the step heading in the demo flow, and to the first
              invalid field on error.
            </li>
            <li>
              Focus ring: 3px, ≥3:1 against its surface (purple on light, white on dark/purple via{' '}
              <code>.surface-dark</code>).
            </li>
            <li>
              Targets ≥ 44px for primary controls (2.5.8). The sticky header never hides focused content (2.4.11), via
              scroll-margin.
            </li>
            <li>
              Errors in text, not colour alone, linked with <code>aria-describedby</code>. Inputs use{' '}
              <code>autocomplete</code> (1.3.5).
            </li>
            <li>
              Tabs follow the APG pattern. Dialog (MUI) traps focus and restores it on close. The language switch sets{' '}
              <code>&lt;html lang&gt;</code>.
            </li>
          </ul>
        </DsSection>
      </div>
    </div>
  )
}
