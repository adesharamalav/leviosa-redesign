import { createContext, use, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import {
  CalendarDays,
  ChartLine,
  Check,
  ChevronRight,
  Clock,
  FileText,
  Globe,
  Keyboard,
  KeyRound,
  MessagesSquare,
  Pill,
  ReceiptText,
  ScanLine,
  ShieldCheck,
  TabletSmartphone,
  TestTube,
  type LucideIcon,
} from 'lucide-react'
import { useLanguage } from '@/context/language/useLanguage'
import { cn } from '@/lib/utils'

export type RoleScreenId = 'managers' | 'clinicians' | 'patients'

/** Design size of every screen; ScaledStage shrinks it to fit (like a screenshot), so the layout never reflows */
const STAGE = { width: 640, height: 440 }

/** The feature the visitor is pointing at in the list, or null */
const SpotContext = createContext<string | null>(null)

/**
 * One feature's part of the screen. When its feature is pointed at in the list it lifts above
 * the Dim layer with a purple ring. Must not sit inside a transformed ancestor (other than the
 * screen root), or its z-index can't climb above the Dim layer.
 */
function Region({
  id,
  dimSelf,
  className,
  style,
  children,
}: {
  /** Feature id from the JSON; omit for a part that belongs to no single feature */
  id?: string
  /** For parts outside a Dim layer (the floating cards): fade when another feature is pointed at */
  dimSelf?: boolean
  className?: string
  style?: CSSProperties
  children?: ReactNode
}) {
  const spot = use(SpotContext)
  const on = id !== undefined && spot === id
  return (
    <div
      style={style}
      className={cn(
        'rounded-[10px] transition-[box-shadow,scale,opacity] duration-200 ease-out',
        on &&
          'relative z-10 shadow-[0_0_0_2px_var(--color-primary),0_14px_32px_-10px_rgb(78_0_221/0.45)] motion-safe:scale-[1.035]',
        dimSelf && spot && !on && 'opacity-40',
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Washes out everything under it except the pointed-at Region */
function Dim({ className }: { className?: string }) {
  const spot = use(SpotContext)
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 z-[5] bg-white/65 backdrop-blur-[2px] transition-opacity duration-200',
        spot ? 'opacity-100' : 'opacity-0',
        className,
      )}
    />
  )
}

function ScaledStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / STAGE.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className="relative mx-auto aspect-[640/440] w-full max-w-[640px]">
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width: STAGE.width, height: STAGE.height, transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  )
}

/** The clinic system's browser window: the same frame for every staff role ("one system") */
function ClinicWindow({
  sidebar,
  children,
}: {
  sidebar: { icons: LucideIcon[]; active: number }
  children: ReactNode
}) {
  return (
    <div className="absolute inset-0 flex flex-col rounded-[18px] bg-white text-[12px] leading-snug text-ink shadow-[0_28px_60px_-24px_rgb(30_20_60/0.45)] ring-1 ring-border">
      <div className="flex h-9 shrink-0 items-center border-b border-border px-4">
        <span className="flex gap-1.5">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="size-2.5 rounded-full bg-border" />
          ))}
        </span>
        <span className="mx-auto rounded-full bg-lavender px-4 py-0.5 text-[11px] text-ink-muted">
          clinicname.leviosa.is
        </span>
        <span className="w-[42px]" />
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="flex w-12 shrink-0 flex-col items-center gap-1.5 border-r border-border py-3">
          <span className="mb-2 size-3 rounded-full bg-mint" />
          {sidebar.icons.map((SideIcon, index) => (
            <span
              key={index}
              className={cn(
                'grid size-8 place-items-center rounded-lg text-ink-muted',
                index === sidebar.active && 'bg-primary-soft text-primary',
              )}
            >
              <SideIcon className="size-4" strokeWidth={1.8} />
            </span>
          ))}
        </div>
        {children}
      </div>
      <Dim className="rounded-[18px]" />
    </div>
  )
}

function Chip({
  icon: ChipIcon,
  tone,
  children,
}: {
  icon: LucideIcon
  tone: 'mint' | 'peach' | 'lavender'
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap',
        tone === 'mint' && 'bg-mint/35 text-ink',
        tone === 'peach' && 'bg-peach/45 text-ink',
        tone === 'lavender' && 'bg-white text-primary',
      )}
    >
      <ChipIcon className="size-3" strokeWidth={2} />
      {children}
    </span>
  )
}

const HOUR = 72
const DAY_START = 8

/** Reception and the clinic manager: the day's calendar, check-in, reminders, invoices and claims */
function FrontDesk() {
  const { t } = useLanguage()
  const front = t.home.roles.screens.front
  const scenes = t.home.journey.scenes
  const [ari, soley, kari] = front.practitioners

  // Fictional appointments: [column, start hour, length in hours, name, extra]
  const blocks: {
    column: number
    start: number
    length: number
    name: string
    region?: string
    chip?: ReactNode
    selected?: boolean
  }[] = [
    { column: 0, start: 8.5, length: 0.75, name: 'Anna', selected: true },
    {
      column: 0,
      start: 10.25,
      length: 0.75,
      name: 'Gunnar',
      chip: (
        <Chip icon={Globe} tone="lavender">
          {front.bookedOnline}
        </Chip>
      ),
    },
    {
      column: 1,
      start: 9,
      length: 0.75,
      name: scenes.kiosk.patients[0].name,
      region: 'checkin',
      chip: (
        <Chip icon={TabletSmartphone} tone="mint">
          {scenes.kiosk.status}
        </Chip>
      ),
    },
    { column: 1, start: 10.5, length: 0.5, name: 'Elín' },
    { column: 2, start: 8.25, length: 0.5, name: 'Ólafur' },
    {
      column: 2,
      start: 9.5,
      length: 0.75,
      name: scenes.kiosk.patients[1].name,
      region: 'automation',
      chip: (
        <Chip icon={Clock} tone="peach">
          {front.reminderSent}
        </Chip>
      ),
    },
  ]
  const time = (hours: number) =>
    `${String(Math.floor(hours)).padStart(2, '0')}:${String((hours % 1) * 60).padStart(2, '0')}`

  return (
    <ClinicWindow sidebar={{ icons: [CalendarDays, MessagesSquare, ReceiptText, ChartLine], active: 0 }}>
      <div className="flex min-w-0 flex-1 flex-col p-3.5">
        <div className="flex h-[38px] items-center gap-2">
          <span className="font-serif text-[18px]">{front.title}</span>
          <span className="rounded-full bg-lavender px-2 py-0.5 text-[11px] text-ink-muted">{front.today}</span>
          <Region id="overview" className="ml-auto flex items-end gap-2 px-2 py-1">
            <span className="text-[10px] text-ink-muted">{front.overview}</span>
            <span className="flex h-6 items-end gap-[3px]">
              {[40, 65, 55, 80, 70, 45, 30].map((height, index) => (
                <span
                  key={index}
                  className={cn('w-[5px] rounded-sm', index === 3 ? 'bg-primary' : 'bg-primary/25')}
                  style={{ height: `${height}%` }}
                />
              ))}
            </span>
          </Region>
        </div>

        <Region id="calendar" className="mt-2.5 flex-1 bg-white p-1">
          <div className="grid grid-cols-[32px_repeat(3,minmax(0,1fr))] gap-1.5 pb-1.5">
            <span />
            {[ari, soley, kari].map((name, index) => (
              <span key={index} className="flex items-center gap-1.5 text-[11px] font-medium">
                <span
                  className={cn(
                    'grid size-5 place-items-center rounded-full text-[10px]',
                    ['bg-cyan', 'bg-peach/60', 'bg-mint/50'][index],
                  )}
                >
                  {name[0]}
                </span>
                {name}
              </span>
            ))}
          </div>
          <div className="relative grid grid-cols-[32px_repeat(3,minmax(0,1fr))] gap-1.5" style={{ height: HOUR * 4 }}>
            {[0, 1, 2, 3].map((row) => (
              <span
                key={row}
                className="absolute inset-x-0 border-t border-dashed border-border text-[10px] text-ink-muted"
                style={{ top: row * HOUR }}
              >
                <span className="relative -top-[7px] bg-white pr-1">{time(DAY_START + row)}</span>
              </span>
            ))}
            {blocks.map((block) => (
              <Region
                key={block.name}
                id={block.region}
                className={cn(
                  'absolute flex flex-col items-start gap-0.5 rounded-md border-l-[3px] px-1.5 py-1',
                  block.selected ? 'border-primary bg-primary-soft' : 'border-primary/30 bg-lavender',
                )}
                // Columns start after the 32px time gutter; 50px = gutter + three 6px gaps
                style={{
                  top: (block.start - DAY_START) * HOUR + 2,
                  height: block.length * HOUR - 4,
                  left: `calc(38px + ${block.column} * ((100% - 50px) / 3 + 6px))`,
                  width: 'calc((100% - 50px) / 3)',
                }}
              >
                <span className="flex w-full items-baseline justify-between gap-1 font-medium">
                  {block.name}
                  <span className="text-[10px] font-normal text-ink-muted">{time(block.start)}</span>
                </span>
                {block.chip}
              </Region>
            ))}
          </div>
        </Region>
      </div>

      <div className="flex w-[196px] shrink-0 flex-col gap-2.5 border-l border-border p-3">
        <div>
          <p className="font-medium">Anna</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-muted">
            {time(8.5)}
            <span className="grid size-4 place-items-center rounded-full bg-cyan text-[9px] text-ink">{ari[0]}</span>
            {ari}
          </p>
        </div>
        <Region id="invoicing" className="bg-white p-2.5 ring-1 ring-border">
          <p className="mb-2 flex items-center gap-1.5 font-medium">
            <ReceiptText className="size-3.5 text-primary" strokeWidth={2} />
            {scenes.invoicing.title}
          </p>
          <ul className="grid gap-1.5">
            {scenes.invoicing.lines.map((line, index) => (
              <li key={index} className="flex items-center justify-between gap-2 text-[11px]">
                <span className="min-w-0 truncate">{line}</span>
                <span className={cn('h-1.5 shrink-0 rounded-full bg-border', ['w-6', 'w-4', 'w-5'][index])} />
              </li>
            ))}
          </ul>
        </Region>
        <Region id="claims" className="flex items-start gap-1.5 bg-success-soft p-2.5 text-[11px] text-success">
          <ShieldCheck className="size-3.5 shrink-0" strokeWidth={2} />
          {scenes.invoicing.status}
        </Region>
      </div>
    </ClinicWindow>
  )
}

/** Doctors and psychologists: the note, the orders and the patient's answers, nothing else */
function Consultation() {
  const { t } = useLanguage()
  const consult = t.home.roles.screens.consult
  const scenes = t.home.journey.scenes
  const patient = scenes.kiosk.patients[0]
  const orderIcons = [Pill, TestTube, ScanLine]

  return (
    <ClinicWindow sidebar={{ icons: [CalendarDays, FileText, MessagesSquare, ChartLine], active: 1 }}>
      <Region id="focus" className="flex min-w-0 flex-1 flex-col rounded-none bg-white p-3.5">
        <div className="flex h-[38px] items-center gap-2">
          <span className="grid size-7 place-items-center rounded-full bg-mint/50 text-[12px] font-medium">
            {patient.name[0]}
          </span>
          <span className="font-serif text-[18px]">{patient.name}</span>
          <span className="text-[11px] text-ink-muted">{consult.title}</span>
          <Region
            id="shortcuts"
            className="ml-auto flex items-center gap-1.5 rounded-md border border-b-2 border-border bg-white px-2 py-1 text-[11px]"
          >
            <Keyboard className="size-3.5 text-primary" strokeWidth={2} />
            {consult.shortcuts}
          </Region>
        </div>

        <Region id="notes" className="mt-2.5 flex-1 bg-white p-3 ring-1 ring-border">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] text-primary">
            <FileText className="size-3" strokeWidth={2} />
            {scenes.documentation.template}
          </span>
          <dl className="mt-3 grid gap-3">
            {scenes.documentation.fields.map((field, index) => (
              <div key={field.label}>
                <dt className="text-[10px] font-medium text-ink-muted">{field.label}</dt>
                <dd className="mt-0.5 text-[12.5px]">
                  {field.text}
                  {index === scenes.documentation.fields.length - 1 && (
                    <span className="ml-0.5 inline-block h-3.5 w-px translate-y-0.5 bg-primary" />
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 grid gap-1.5">
            {['w-11/12', 'w-4/5', 'w-2/3'].map((width) => (
              <span key={width} className={cn('h-1.5 rounded-full bg-lavender', width)} />
            ))}
          </div>
        </Region>

        <Region id="orders" className="mt-2.5 flex gap-1.5 p-1">
          {scenes.orders.items.map((item, index) => {
            const OrderIcon = orderIcons[index]
            return (
              <span
                key={index}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[11px] font-medium"
              >
                <OrderIcon className="size-3.5 text-primary" strokeWidth={2} />
                {item}
              </span>
            )
          })}
        </Region>
      </Region>

      <div className="flex w-[190px] shrink-0 flex-col gap-2.5 border-l border-border bg-lavender/60 p-3">
        <Region id="questionnaires" className="bg-white p-2.5 ring-1 ring-border">
          <p className="mb-2 font-medium">{scenes.questionnaire.title}</p>
          <ul className="grid gap-1.5">
            {scenes.questionnaire.items.map((item, index) => (
              <li key={index} className="flex items-center gap-1.5 text-[11px]">
                <span className="grid size-4 place-items-center rounded-full bg-mint/50">
                  <Check className="size-2.5" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Region>
        <Region id="messages" className="bg-white p-2.5 ring-1 ring-border">
          <p className="mb-1.5 flex items-center gap-1.5 font-medium">
            <MessagesSquare className="size-3.5 text-primary" strokeWidth={2} />
            {scenes.communication.title}
            <span className="ml-auto size-2 rounded-full bg-pink" />
          </p>
          <p className="text-[11px] text-ink-muted">{scenes.communication.colleague}</p>
          <p className="mt-1 line-clamp-2 text-[11px]">{scenes.communication.messages[0].text}</p>
        </Region>
      </div>
    </ClinicWindow>
  )
}

/** Patients: the portal on their phone, signed in with electronic ID */
function Portal() {
  const { t } = useLanguage()
  const portal = t.home.roles.screens.portal
  const scenes = t.home.journey.scenes
  const tabIcons = [CalendarDays, MessagesSquare, ReceiptText, FileText]

  return (
    <div className="absolute inset-0 text-[12px] leading-snug text-ink">
      <Region
        id="eid"
        dimSelf
        className="absolute top-[86px] left-[18px] w-[178px] -rotate-3 rounded-2xl bg-white p-4 shadow-[0_18px_40px_-18px_rgb(30_20_60/0.45)] ring-1 ring-border"
      >
        <span className="mb-3 grid size-9 place-items-center rounded-full bg-primary-soft text-primary">
          <KeyRound className="size-4.5" strokeWidth={2} />
        </span>
        <p className="font-medium">{portal.eid}</p>
      </Region>

      {/* Phone: positioned with left/top, not a transform, so its Regions can rise above its Dim layer */}
      <div className="absolute top-0 left-[200px] h-[440px] w-[240px] rounded-[38px] bg-ink p-[7px] shadow-[0_28px_60px_-24px_rgb(30_20_60/0.55)]">
        <div className="relative flex h-full flex-col rounded-[31px] bg-white px-3.5 pt-2.5 pb-4">
          <span className="mx-auto mb-3 h-4 w-16 rounded-full bg-ink" />
          <p className="mb-2.5 font-serif text-[18px]">{portal.title}</p>

          <Region id="booking" className="bg-white p-2.5 ring-1 ring-border">
            <p className="mb-2 font-medium">{scenes.booking.title}</p>
            <div className="mb-2 grid grid-cols-5 gap-1">
              {scenes.booking.days.map((day, index) => (
                <span
                  key={day}
                  className={cn(
                    'rounded-md py-1 text-center text-[10px]',
                    index === 1 ? 'bg-primary text-white' : 'bg-lavender',
                  )}
                >
                  {day}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1">
              {scenes.booking.slots.map((slot) => (
                <span
                  key={slot}
                  className={cn(
                    'rounded-md border py-1 text-center text-[10px]',
                    slot === '10:30' ? 'border-primary bg-primary-soft font-medium text-primary' : 'border-border',
                  )}
                >
                  {slot}
                </span>
              ))}
            </div>
          </Region>

          <Region id="portal" className="mt-2.5 bg-white">
            <ul className="divide-y divide-border">
              {scenes.portal.tabs.map((tab, index) => {
                const TabIcon = tabIcons[index]
                return (
                  <li key={tab} className="flex items-center gap-2 py-[7px] text-[11.5px]">
                    <TabIcon className="size-3.5 text-primary" strokeWidth={2} />
                    {tab}
                    {index === 1 && <span className="size-1.5 rounded-full bg-pink" />}
                    <ChevronRight className="ml-auto size-3.5 text-ink-muted" />
                  </li>
                )
              })}
            </ul>
            <p className="mt-1 flex items-center gap-1.5 rounded-md bg-success-soft px-2 py-1.5 text-[10.5px] text-success">
              <Check className="size-3 shrink-0" strokeWidth={3} />
              <span>
                {scenes.portal.document}: {scenes.portal.signed.toLowerCase()}
              </span>
            </p>
          </Region>

          <Dim className="rounded-[31px]" />
        </div>
      </div>

      <Region
        id="booking"
        dimSelf
        className="absolute top-[262px] right-[14px] w-[184px] rotate-3 rounded-2xl bg-white p-4 shadow-[0_18px_40px_-18px_rgb(30_20_60/0.45)] ring-1 ring-border"
      >
        <span className="mb-3 grid size-9 place-items-center rounded-full bg-mint/50">
          <Check className="size-4.5" strokeWidth={2.5} />
        </span>
        <p className="font-medium">{scenes.booking.confirmation}</p>
      </Region>
    </div>
  )
}

/**
 * The chosen role's own screen, drawn (not screenshotted) from the same strings as the journey
 * scenes, with fictional names. Decorative: the feature list next to it says everything in words.
 */
export function RoleScreen({ role, spot }: { role: RoleScreenId; spot: string | null }) {
  return (
    <div aria-hidden="true" className="select-none">
      <SpotContext value={spot}>
        <ScaledStage>
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={role}
              className="absolute inset-0"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
            >
              {role === 'managers' ? <FrontDesk /> : role === 'clinicians' ? <Consultation /> : <Portal />}
            </m.div>
          </AnimatePresence>
        </ScaledStage>
      </SpotContext>
    </div>
  )
}
