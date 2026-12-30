import type { ReactNode } from 'react'

interface DsSectionProps {
  id: string
  title: string
  description?: string
  children: ReactNode
}

export function DsSection({ id, title, description, children }: DsSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-b border-border py-12 last:border-b-0">
      <h2 id={`${id}-title`} className="mb-2 text-2xl font-bold">
        {title}
      </h2>
      {description && <p className="mb-6 max-w-[70ch] text-ink-muted">{description}</p>}
      {children}
    </section>
  )
}

export function CodeSample({ children }: { children: string }) {
  return (
    <pre className="mt-4 overflow-x-auto rounded-md bg-ink p-4 text-[0.8125rem] leading-relaxed text-slate-100">
      <code>{children}</code>
    </pre>
  )
}
