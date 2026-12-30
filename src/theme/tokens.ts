/**
 * Design tokens: TypeScript side.
 * Colours are retained from the live www.leviosa.is stylesheet and illustrations, so the
 * redesign evolves the existing identity rather than replacing it. Consumed by the MUI theme
 * (src/theme/muiTheme.ts), Framer Motion presets and the design-system page.
 * The same values are exposed to Tailwind in src/index.css (@theme).
 */
export const colorTokens = {
  primary: { value: '#4E00DD', role: 'Brand purple: headings, primary actions, footer', source: 'live site' },
  'primary-hover': { value: '#6A1FF3', role: 'Hover/pressed on primary', source: 'live site' },
  'primary-soft': { value: '#F3EDFD', role: 'Icon tiles, selected states', source: 'live site (7% purple)' },
  lavender: { value: '#FAF7FE', role: 'Hero block and alternating sections', source: 'live site' },
  ink: { value: '#1E143C', role: 'Body text, dark surfaces', source: 'live site' },
  'ink-muted': { value: '#4F4766', role: 'Secondary text', source: 'derived from ink for AA on lavender' },
  border: { value: '#E6E0F2', role: 'Decorative dividers and card edges', source: 'derived' },
  'border-strong': { value: '#7D7596', role: 'Input borders (≥3:1, WCAG 1.4.11)', source: 'derived' },
  mint: { value: '#46EFC8', role: 'Scribble highlight, accent on dark', source: 'live site' },
  cyan: { value: '#B4F4F9', role: 'Scribble highlight, image blocks', source: 'live site' },
  peach: { value: '#FFB487', role: 'Scribble highlight, time tags', source: 'live site' },
  pink: { value: '#EA78EB', role: 'Illustration accent (decorative only)', source: 'live site illustrations' },
  danger: { value: '#B02A37', role: 'Errors', source: 'Bootstrap palette (already in live CSS)' },
  success: { value: '#146C43', role: 'Success', source: 'Bootstrap palette (already in live CSS)' },
  placeholder: { value: '#8A3B00', role: 'Review-mode badges for unverified content (?review)', source: 'internal' },
} as const

export type ColorToken = keyof typeof colorTokens

export const tokens = {
  color: Object.fromEntries(Object.entries(colorTokens).map(([name, { value }]) => [name, value])) as Record<
    ColorToken,
    string
  >,
  font: {
    sans: '"Mark Pro", "Mark Pro Fallback", system-ui, sans-serif',
    serif: '"Le Monde", "Le Monde Fallback", Georgia, serif',
  },
  radius: { sm: 8, md: 12, lg: 16, xl: 24, pill: 88 },
  /** 4px base spacing scale; Tailwind's default spacing (0.25rem steps) matches it */
  space: [4, 8, 12, 16, 24, 32, 48, 64, 96],
  typeScale: [
    {
      name: 'Display / h1 (Le Monde)',
      className: 'font-serif text-5xl sm:text-[70px] leading-[1.15] text-primary',
      size: '48–70px',
    },
    {
      name: 'Heading / h2 (Le Monde)',
      className: 'font-serif text-4xl sm:text-[60px] leading-[1.15] text-primary',
      size: '36–60px',
    },
    { name: 'Heading / h3 (Le Monde)', className: 'font-serif text-[23px] leading-tight', size: '23px' },
    { name: 'Lead (Mark Pro Book)', className: 'text-[21px] leading-[1.4]', size: '21px / 1.4' },
    { name: 'Body (Mark Pro Book)', className: 'text-base', size: '16px / 1.5' },
    { name: 'Button / label (Mark Pro Medium)', className: 'text-[15px] font-medium', size: '15px' },
  ],
  motion: {
    /** seconds */
    fast: 0.15,
    base: 0.3,
    slow: 0.5,
    /** The live site's scribble highlight animates in 0.7s */
    scribble: 0.7,
    ease: [0.2, 0, 0, 1] as [number, number, number, number],
  },
} as const
