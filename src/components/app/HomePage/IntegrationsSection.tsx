import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { m, useInView, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, IdCard, KeyRound, Pill, ShieldCheck, type LucideIcon } from 'lucide-react'
import { Placeholder } from '@/components/app/shared/Placeholder'
import { useLanguage } from '@/context/language/useLanguage'
import { cn } from '@/lib/utils'

/** Clinic | Leviosa spine | public service. The white panel's left edge is the spine: (100% − 56px) / 2.6 + 28px */
const grid = 'lg:grid-cols-[minmax(0,1fr)_56px_minmax(0,1.6fr)]'
const panelLeft = 'calc((100% - 56px) / 2.6 + 28px)'

/** Presentational only (not logos): what each connection is about */
const icons: Record<string, LucideIcon> = { si: ShieldCheck, registry: IdCard, eid: KeyRound, health: Pill }

type Integrations = ReturnType<typeof useLanguage>['t']['home']['integrations']
type Item = Integrations['items'][number]

function RoleChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-[13px] font-medium text-ink ring-1 ring-border">
      {children}
    </span>
  )
}

function OutPill({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap text-primary">
      <span className="sr-only">{label}: </span>
      {children}
      <ArrowRight className="size-3.5" aria-hidden="true" />
    </span>
  )
}

function BackPill({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-mint/35 px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap text-ink">
      <ArrowLeft className="size-3.5" aria-hidden="true" />
      <span className="sr-only">{label}: </span>
      {children}
    </span>
  )
}

/** A data "packet" running along a line once (CSS keyframes in index.css) */
function Packet({ back, delay }: { back?: boolean; delay: number }) {
  return (
    <span
      aria-hidden="true"
      className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary opacity-0 shadow-[0_0_0_4px_rgb(70_239_200/0.5)]"
      style={{ animation: `${back ? 'travel-back' : 'travel'} 0.6s ease-in-out ${delay}s both` }}
    />
  )
}

/**
 * One connection, read left to right: what someone does at the clinic, what Leviosa sends
 * (and gets back), and the public service on the other end. The first time it scrolls into
 * view a packet runs the route once; pointing at the row runs it again.
 */
function Connection({ item, labels }: { item: Item; labels: Pick<Integrations, 'sends' | 'returns'> }) {
  const ref = useRef<HTMLLIElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduceMotion = useReducedMotion()
  const [run, setRun] = useState(0)
  const play = inView && !reduceMotion
  const draw = { scaleX: inView ? 1 : 0 }
  const drawTransition = (delay: number) => ({ duration: 0.5, ease: [0.22, 1, 0.36, 1] as const, delay })
  // Packet timing: clinic → spine, spine → service, then (two-way) service → spine → clinic
  const start = run === 0 ? 0.55 : 0
  const ServiceIcon = icons[item.id] ?? ShieldCheck

  return (
    <li
      ref={ref}
      onPointerEnter={() => setRun((count) => count + 1)}
      className={cn('group/row relative pl-9 lg:col-span-3 lg:grid lg:grid-cols-subgrid lg:pl-0')}
    >
      {/* Spine and node, narrow screens */}
      <span
        aria-hidden="true"
        className="absolute top-0 bottom-0 left-[7px] w-0.5 bg-primary/20 group-last/row:bottom-auto group-last/row:h-[38px] lg:hidden"
      />
      <span
        aria-hidden="true"
        className="absolute top-[38px] left-0 size-4 -translate-y-1/2 rounded-full border-[3px] border-primary bg-white lg:hidden"
      />

      {/* Public service (first in the reading order: the heading) */}
      <div className="py-6 lg:col-start-3 lg:row-start-1 lg:flex lg:py-7">
        <div className="min-w-0 flex-1">
          {/* The icon is dropped on phones, where the spine's node already marks each row */}
          <div className="flex items-start gap-4">
            <span className="-mt-[5px] hidden size-10 shrink-0 sm:grid place-items-center rounded-full bg-primary-soft text-primary transition-colors group-hover/row:bg-primary group-hover/row:text-white">
              <ServiceIcon className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-[24px] leading-[30px] sm:text-[26px]">{item.name}</h3>
              <p className="mt-1.5 max-w-[44ch] text-[15px] leading-relaxed text-ink-muted">
                {item.description}{' '}
                {'placeholder' in item && item.placeholder && <Placeholder>{item.placeholder}</Placeholder>}
              </p>
              {/* The route, narrow screens */}
              <div className="mt-4 grid gap-2 text-[15px] lg:hidden">
                <p className="flex flex-wrap items-center gap-2">
                  <RoleChip>{item.role}</RoleChip>
                  {item.action}
                </p>
                <p className="flex flex-wrap items-center gap-2">
                  <OutPill label={labels.sends}>{item.out}</OutPill>
                  {item.back && <BackPill label={labels.returns}>{item.back}</BackPill>}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* The route, wide screens: spine → service */}
        <div className="relative mr-6 hidden w-[200px] shrink-0 lg:order-first lg:block">
          <span className="absolute -top-[15px] left-1/2 -translate-x-1/2">
            <OutPill label={labels.sends}>{item.out}</OutPill>
          </span>
          <span className="absolute top-[14px] right-0 -left-5 h-0.5">
            <m.span
              aria-hidden="true"
              className="absolute inset-0 origin-left bg-primary/25 transition-colors group-hover/row:bg-primary"
              initial={false}
              animate={draw}
              transition={drawTransition(0.2)}
            />
            {play && (
              <span key={run}>
                <Packet delay={start + 0.5} />
                {item.back && <Packet back delay={start + 1.2} />}
              </span>
            )}
          </span>
          {item.back && (
            <span className="absolute top-[23px] left-1/2 -translate-x-1/2">
              <BackPill label={labels.returns}>{item.back}</BackPill>
            </span>
          )}
        </div>
      </div>

      {/* At the clinic, wide screens: who does what → spine */}
      <div className="hidden items-start gap-4 py-7 lg:col-start-1 lg:row-start-1 lg:flex">
        <div className="max-w-[75%] shrink-0">
          <p className="text-lg leading-[30px] font-medium">{item.action}</p>
          <p className="mt-1.5">
            <RoleChip>{item.role}</RoleChip>
          </p>
        </div>
        <span className="relative mt-[14px] h-0.5 min-w-10 flex-1">
          <span className="absolute inset-y-0 left-0 -right-5">
            <m.span
              aria-hidden="true"
              className="absolute inset-0 origin-left bg-primary/25 transition-colors group-hover/row:bg-primary"
              initial={false}
              animate={draw}
              transition={drawTransition(0)}
            />
            {play && (
              <span key={run}>
                <Packet delay={start} />
                {item.back && <Packet back delay={start + 1.7} />}
              </span>
            )}
          </span>
        </span>
      </div>

      {/* Spine and node, wide screens */}
      <div aria-hidden="true" className="relative hidden lg:col-start-2 lg:row-start-1 lg:block">
        <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-primary/20 group-last/row:bottom-auto group-last/row:h-[43px]" />
        <span className="absolute top-[43px] left-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-primary bg-white transition-colors group-hover/row:bg-mint" />
      </div>
    </li>
  )
}

/**
 * "Does it connect to the national systems?" is a yes/no question every Icelandic clinic asks
 * before a demo: without Sjúkratryggingar, Þjóðskrá, electronic ID and the national prescription
 * and request services, staff retype everything. It's also the site's trust signal, because it
 * can be checked, unlike badges or customer logos (unverified, so not used).
 *
 * So each connection is shown as a route, not a card: who does what at the clinic, what
 * Leviosa sends (and gets back), and which public service is on the other end. The white panel
 * is the public side; Leviosa is the spine on the border between the two.
 */
export function IntegrationsSection() {
  const { t } = useLanguage()
  const integrations = t.home.integrations

  return (
    <section
      id="integrations"
      aria-labelledby="integrations-title"
      className="overflow-x-clip bg-lavender py-20 sm:py-28"
    >
      <div className="container-page">
        {/* Stacked like the roles section's: in a narrow column the heading broke into three lines */}
        <div className="mb-12 max-w-[760px] lg:mb-20">
          <h2 id="integrations-title" className="text-4xl text-balance sm:text-5xl lg:text-[56px]">
            {integrations.title}
          </h2>
          <p className="mt-5 max-w-[50ch] text-lg leading-[1.45] text-balance sm:text-[21px]">
            {integrations.description}
          </p>
        </div>

        <div className="relative isolate">
          {/* The public side */}
          <div
            aria-hidden="true"
            className="absolute -top-10 -right-[50vw] -bottom-12 -z-10 hidden rounded-l-[40px] bg-white lg:block"
            style={{ left: panelLeft }}
          />

          {/* Column labels and the Leviosa hub at the top of the spine */}
          <div aria-hidden="true" className={cn('relative mb-1 flex items-center lg:mb-0 lg:grid lg:h-12', grid)}>
            <span className="hidden text-[15px] text-ink-muted lg:block">{integrations.columns.clinic}</span>
            <span className="relative h-12 w-4 lg:w-auto">
              <span className="absolute top-1/2 bottom-0 left-[7px] w-0.5 bg-primary/20 lg:left-1/2 lg:-translate-x-1/2" />
              <span className="absolute top-1/2 left-0 inline-flex -translate-y-1/2 items-center gap-2 rounded-full bg-primary py-1.5 pr-4 pl-3 text-[15px] font-medium text-white shadow-card lg:left-1/2 lg:-translate-x-1/2">
                <span className="size-2.5 rounded-full bg-mint" />
                {integrations.hub}
              </span>
            </span>
            <span className="hidden text-[15px] text-ink-muted lg:block lg:pl-[224px]">
              {integrations.columns.service}
            </span>
          </div>

          <ul className={cn('lg:grid', grid)}>
            {integrations.items.map((item) => (
              <Connection key={item.id} item={item} labels={integrations} />
            ))}
          </ul>

          <div className={cn('mt-4 pl-9 lg:mt-6 lg:grid lg:pl-0', grid)}>
            <p className="text-[15px] lg:col-start-3 lg:pl-[224px]">
              {integrations.more.text}{' '}
              <Link
                to={integrations.more.to}
                className="inline-flex items-center gap-1.5 font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
              >
                {integrations.more.link}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
