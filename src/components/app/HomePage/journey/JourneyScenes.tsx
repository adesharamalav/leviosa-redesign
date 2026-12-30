import { useRef, useState } from 'react'
import { m, useInView, useReducedMotion } from 'framer-motion'
import {
  Bell,
  CalendarDays,
  Check,
  CircleCheck,
  ClipboardList,
  FileText,
  FlaskConical,
  MessageCircleHeart,
  MousePointer2,
  PenLine,
  Pill,
  ReceiptText,
  ScanLine,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react'
import { AnimatedBeam } from '@/components/ui/animated-beam'
import { AnimatedList } from '@/components/ui/animated-list'
import { TypingAnimation } from '@/components/ui/typing-animation'
import { useLanguage } from '@/context/language/useLanguage'
import { cn } from '@/lib/utils'
import { DrawnCheck, SceneFrame, type SceneTone } from './SceneFrame'

/*
 * One small UI scene per workflow. Every name, time and message is fictional; amounts are
 * left as neutral bars so the scenes never read as prices or statistics. Library use:
 * GSAP timelines (booking, questionnaire, kiosk, invoicing, portal), Magic UI Typing Animation
 * (documentation), Animated Beam (prescriptions and requests) and Animated List (messages, reminders).
 */

type Scenes = ReturnType<typeof useLanguage>['t']['home']['journey']['scenes']

interface SceneProps {
  tone: SceneTone
  lean: 'left' | 'right'
}

function useScene<K extends keyof Scenes>(key: K): Scenes[K] {
  return useLanguage().t.home.journey.scenes[key]
}

function CardTitle({ icon: IconComponent, children }: { icon: LucideIcon; children: string }) {
  return (
    <p className="mb-3 flex items-center gap-2 text-[14px] font-medium">
      <span className="grid size-7 place-items-center rounded-lg bg-primary-soft text-primary">
        <IconComponent className="size-4" />
      </span>
      {children}
    </p>
  )
}

/* 1. Booking: days and slots appear, a pointer picks 10:30, the slot fills, confirmation slides up */
function BookingScene(props: SceneProps) {
  const scene = useScene('booking')
  const chosenDay = 1
  const chosenSlot = 2
  return (
    <SceneFrame
      {...props}
      build={(tl, q) => {
        tl.from(q('[data-day]'), { y: 10, opacity: 0, stagger: 0.05, duration: 0.35 }, 0.4)
          .from(q('[data-slot]'), { scale: 0.85, opacity: 0, stagger: 0.05, duration: 0.35 }, '<0.15')
          .from(q('[data-pointer]'), { x: 70, y: 60, opacity: 0, duration: 0.7, ease: 'power2.inOut' })
          .to(q('[data-pointer]'), { scale: 0.85, duration: 0.1, yoyo: true, repeat: 1 })
          .from(q('[data-chosen]'), { backgroundColor: '#ffffff', color: '#1e143c', duration: 0.25 }, '<')
          .from(q('[data-booked]'), { scale: 0, duration: 0.35, ease: 'back.out(2)' })
          .from(q('[data-toast]'), { y: 14, opacity: 0, duration: 0.45 })
      }}
    >
      <CardTitle icon={CalendarDays}>{scene.title}</CardTitle>
      <div className="grid grid-cols-5 gap-1.5">
        {scene.days.map((day, index) => (
          <span
            key={day}
            data-day
            className={cn(
              'rounded-lg py-1.5 text-center text-xs',
              index === chosenDay ? 'bg-ink text-white' : 'bg-lavender text-ink-muted',
            )}
          >
            {day}
          </span>
        ))}
      </div>
      <div className="relative mt-3 grid grid-cols-3 gap-2">
        {scene.slots.map((slot, index) => (
          <span
            key={slot}
            data-slot
            {...(index === chosenSlot && { 'data-chosen': true })}
            className={cn(
              'relative rounded-lg border py-2 text-center tabular-nums',
              index === chosenSlot ? 'border-primary bg-primary text-white' : 'border-border',
            )}
          >
            {slot}
            {index === chosenSlot && (
              <>
                <span
                  data-booked
                  className="absolute -top-2.5 -right-2 rounded-full bg-mint px-1.5 py-px text-[10px] font-medium text-ink"
                >
                  {scene.booked}
                </span>
                <MousePointer2
                  data-pointer
                  className="absolute top-[60%] left-[62%] size-5 fill-white stroke-ink stroke-[1.6]"
                />
              </>
            )}
          </span>
        ))}
      </div>
      <p data-toast className="mt-4 flex items-center gap-2 rounded-xl bg-mint/25 px-3 py-2">
        <CircleCheck className="size-4 shrink-0 text-success" />
        {scene.confirmation}
      </p>
    </SceneFrame>
  )
}

/* 2. Questionnaire: answers fill in one by one, each gets a drawn tick, progress runs to the end */
function QuestionnaireScene(props: SceneProps) {
  const scene = useScene('questionnaire')
  const answerWidths = ['w-24', 'w-16', 'w-20', 'w-12']
  return (
    <SceneFrame
      {...props}
      build={(tl, q) => {
        const start = 0.5
        const rows = q('[data-row]')
        tl.from(q('[data-progress]'), { scaleX: 0, duration: rows.length * 0.45, ease: 'none' }, start)
        rows.forEach((row, index) => {
          const at = start + index * 0.45
          tl.from(row.querySelector('[data-answer]'), { scaleX: 0, duration: 0.3 }, at)
          tl.from(row.querySelector('[data-tick]'), { backgroundColor: '#ffffff', duration: 0.2 }, at + 0.2)
          tl.from(row.querySelector('[data-draw]'), { strokeDashoffset: 100, duration: 0.25 }, at + 0.25)
        })
        tl.from(q('[data-done]'), { y: 10, opacity: 0, duration: 0.4 })
      }}
    >
      <CardTitle icon={ClipboardList}>{scene.title}</CardTitle>
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-border">
        <div data-progress className="h-full origin-left rounded-full bg-primary" />
      </div>
      <ul className="grid gap-2.5">
        {scene.items.map((item, index) => (
          <li key={index} data-row className="flex items-center gap-3">
            <span
              data-tick
              className="grid size-5 shrink-0 place-items-center rounded-full border border-primary bg-primary text-white"
            >
              <DrawnCheck className="size-3.5" />
            </span>
            <span className="flex-1">{item}</span>
            <span data-answer className={cn('h-2 origin-left rounded-full bg-peach/70', answerWidths[index])} />
          </li>
        ))}
      </ul>
      <p
        data-done
        className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[12px] font-medium text-white"
      >
        <Check className="size-3.5" /> {scene.done}
      </p>
    </SceneFrame>
  )
}

/* 3. Kiosk: the check-in button is tapped and the patient appears on the waiting-room list */
function KioskScene(props: SceneProps) {
  const scene = useScene('kiosk')
  const last = scene.patients.length - 1
  return (
    <SceneFrame
      {...props}
      build={(tl, q) => {
        tl.from(q('[data-kiosk]'), { y: 16, opacity: 0, duration: 0.5 }, 0.35)
          .from(q('[data-waiting]'), { opacity: 0, stagger: 0.12, duration: 0.35 }, '<0.2')
          .to(q('[data-press]'), { scale: 0.9, duration: 0.12, yoyo: true, repeat: 1 }, '+=0.2')
          .fromTo(q('[data-ripple]'), { scale: 0, opacity: 0.55 }, { scale: 2.6, opacity: 0, duration: 0.6 }, '<')
          .from(q('[data-new]'), { x: 36, opacity: 0, duration: 0.5 }, '<0.2')
          .from(q('[data-new-status]'), { scale: 0, duration: 0.35, ease: 'back.out(2)' })
      }}
    >
      {/* Narrow cards (phones): the kiosk screen sits above the list instead of beside it */}
      <div className="grid items-center gap-3 @[300px]:grid-cols-[0.8fr_1.2fr]">
        <div
          data-kiosk
          className="flex items-center justify-between gap-2 overflow-hidden rounded-xl border-[5px] border-ink bg-lavender px-3 py-2.5 text-center @[300px]:block @[300px]:px-2 @[300px]:py-4"
        >
          <p className="font-serif text-[17px] text-primary">{scene.welcome}</p>
          <span
            data-press
            className="relative inline-block rounded-full bg-primary px-3 py-1.5 text-[12px] font-medium text-white @[300px]:mt-3"
          >
            <span data-ripple className="absolute inset-0 rounded-full bg-primary opacity-0" />
            <span className="relative">{scene.button}</span>
          </span>
        </div>
        <div>
          <p className="mb-2 text-[11px] font-medium tracking-wide text-ink-muted uppercase">{scene.listTitle}</p>
          <ul className="grid gap-1.5">
            {scene.patients.map((patient, index) => (
              <li
                key={patient.name}
                {...(index === last ? { 'data-new': true } : { 'data-waiting': true })}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12px]',
                  index === last ? 'bg-cyan/60' : 'bg-lavender',
                )}
              >
                <span className="font-medium">{patient.name}</span>
                <span className="text-ink-muted tabular-nums">{patient.time}</span>
                <span
                  {...(index === last && { 'data-new-status': true })}
                  className="ml-auto inline-flex items-center gap-0.5 text-[10px] text-success"
                >
                  <Check className="size-3" />
                  {scene.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SceneFrame>
  )
}

/* 4. Documentation: the template is picked and its fields write themselves (Magic UI Typing Animation) */
function DocumentationScene(props: SceneProps) {
  const scene = useScene('documentation')
  const speed = 26
  const firstDuration = 500 + Array.from(scene.fields[0]?.text ?? '').length * speed
  return (
    <SceneFrame
      {...props}
      build={(tl, q) => {
        tl.from(q('[data-template]'), { scale: 0.8, opacity: 0, duration: 0.4, ease: 'back.out(2)' }, 0.4)
      }}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="grid size-7 place-items-center rounded-lg bg-primary-soft text-primary">
          <FileText className="size-4" />
        </span>
        <span data-template className="rounded-full bg-primary px-3 py-1 text-[12px] font-medium text-white">
          {scene.template}
        </span>
      </div>
      <div className="grid gap-3">
        {scene.fields.map((field, index) => (
          <div key={field.label}>
            <p className="mb-1 text-[11px] font-medium tracking-wide text-ink-muted uppercase">{field.label}</p>
            <p className="rounded-lg border border-border bg-lavender/60 px-3 py-2">
              <TypingAnimation speed={speed} delay={index === 0 ? 700 : 700 + firstDuration}>
                {field.text}
              </TypingAnimation>
            </p>
          </div>
        ))}
      </div>
    </SceneFrame>
  )
}

/* 5. Prescriptions and requests: each order travels to its destination (Magic UI Animated Beam) */
function OrdersScene(props: SceneProps) {
  const scene = useScene('orders')
  const itemIcons = [Pill, FlaskConical, ScanLine]
  const containerRef = useRef<HTMLDivElement>(null)
  const fromRefs = [useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null)]
  const toRefs = [useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null), useRef<HTMLSpanElement>(null)]
  const inView = useInView(containerRef, { once: true, amount: 0.6 })
  const reduceMotion = useReducedMotion()
  const [arrived, setArrived] = useState<boolean[]>([false, false, false])

  return (
    <SceneFrame {...props}>
      <CardTitle icon={Stethoscope}>{scene.from}</CardTitle>
      <div ref={containerRef} className="relative flex items-center justify-between gap-6 sm:gap-10">
        <ul className="grid gap-3">
          {scene.items.map((item, index) => {
            const ItemIcon = itemIcons[index] ?? Pill
            return (
              <li key={index}>
                <span
                  ref={fromRefs[index]}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-lavender px-2.5 py-1.5 text-[12px]"
                >
                  <ItemIcon className="size-3.5 text-primary" />
                  {item}
                </span>
              </li>
            )
          })}
        </ul>
        <ul className="grid gap-6">
          {scene.targets.map((target, index) => (
            <li key={target}>
              <span
                ref={toRefs[index]}
                className="relative inline-flex items-center rounded-lg border border-border bg-white px-2.5 py-1.5 text-[12px] font-medium"
              >
                {target}
                {(reduceMotion || arrived[index]) && (
                  <m.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-2 -right-2 grid size-4.5 place-items-center rounded-full bg-mint text-ink"
                  >
                    <Check className="size-3" />
                  </m.span>
                )}
              </span>
            </li>
          ))}
        </ul>
        {scene.items.map((_, index) => (
          <AnimatedBeam
            key={index}
            containerRef={containerRef}
            fromRef={fromRefs[index]}
            toRef={toRefs[index]}
            play={inView}
            pathColor="#4e00dd"
            pathOpacity={0.25}
            delay={0.6 + index * 0.5}
            curvature={index === 1 ? 0 : index === 0 ? 14 : -14}
            onArrive={() => setArrived((current) => current.map((value, i) => value || i === index))}
          />
        ))}
      </div>
    </SceneFrame>
  )
}

/* 6. Communication: a short exchange with a colleague arrives message by message (Magic UI Animated List) */
function CommunicationScene(props: SceneProps) {
  const scene = useScene('communication')
  return (
    <SceneFrame {...props}>
      <div className="mb-3 flex items-center gap-2 border-b border-border pb-3">
        <span className="grid size-8 place-items-center rounded-full bg-peach font-medium text-ink">
          {scene.colleague.charAt(0)}
        </span>
        <span>
          <span className="block text-[13px] font-medium">{scene.colleague}</span>
          <span className="block text-[11px] text-ink-muted">{scene.title}</span>
        </span>
      </div>
      <AnimatedList order="oldest-first" delay={1000} startDelay={600} className="min-h-[178px]">
        {scene.messages.map((message) => (
          <div key={message.text} className={cn('flex', message.from === 'me' && 'justify-end')}>
            <p
              className={cn(
                'max-w-[85%] rounded-2xl px-3 py-2 text-[12.5px]',
                message.from === 'me' ? 'rounded-br-sm bg-primary text-white' : 'rounded-bl-sm bg-lavender',
              )}
            >
              {message.text}
              {message.attachment && (
                <span className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-white px-2 py-1 text-[11.5px] font-medium">
                  <FileText className="size-3.5 text-primary" />
                  {message.attachment}
                </span>
              )}
            </p>
          </div>
        ))}
      </AnimatedList>
    </SceneFrame>
  )
}

/* 7. Invoicing: the invoice prints out and is stamped as claimed */
function InvoicingScene(props: SceneProps) {
  const scene = useScene('invoicing')
  const widths = ['w-14', 'w-10', 'w-16']
  return (
    <SceneFrame
      {...props}
      build={(tl, q) => {
        tl.from(q('[data-receipt]'), { yPercent: -100, duration: 1.1, ease: 'power2.out' }, 0.45)
          .from(q('[data-amount]'), { scaleX: 0, stagger: 0.12, duration: 0.3 }, '-=0.3')
          .from(q('[data-stamp]'), { scale: 2.2, opacity: 0, duration: 0.35, ease: 'power4.in' }, '+=0.15')
      }}
    >
      <div className="mx-auto h-2.5 w-[92%] rounded-full bg-ink" />
      <div className="relative mx-auto -mt-1 w-[84%] overflow-hidden pb-1">
        <div data-receipt className="rounded-b-lg border border-t-0 border-border bg-white px-4 pt-4 pb-3 shadow-card">
          <p className="mb-3 flex items-center gap-2 font-medium">
            <ReceiptText className="size-4 text-primary" />
            {scene.title}
          </p>
          <ul className="grid gap-2">
            {scene.lines.map((line, index) => (
              <li key={index} className="flex items-center justify-between gap-3 text-[12px]">
                <span>{line}</span>
                <span data-amount className={cn('h-2 origin-right rounded-full bg-cyan', widths[index])} />
              </li>
            ))}
          </ul>
          <div className="mt-3 border-t border-dashed border-border-strong pt-2">
            <span data-amount className="ml-auto block h-2.5 w-20 origin-right rounded-full bg-ink/80" />
          </div>
        </div>
      </div>
      <p
        data-stamp
        className="mx-auto -mt-3 flex w-fit -rotate-6 items-center gap-1.5 rounded-lg border-2 border-success bg-white px-2.5 py-1 text-[12px] font-medium text-success"
      >
        <CircleCheck className="size-4" />
        {scene.status}
      </p>
    </SceneFrame>
  )
}

/* 8. Patient portal: the tab indicator travels to Documents and a consent form is signed */
function PortalScene(props: SceneProps) {
  const scene = useScene('portal')
  const active = scene.tabs.length - 1
  return (
    <SceneFrame
      {...props}
      build={(tl, q) => {
        tl.from(q('[data-indicator]'), { xPercent: -100 * active, duration: 1.1, ease: 'power2.inOut' }, 0.4)
          .from(q('[data-active-tab]'), { color: '#4f4766', duration: 0.2 }, '-=0.2')
          .from(q('[data-doc]'), { y: 12, opacity: 0, duration: 0.4 })
          .from(q('[data-signature]'), { strokeDashoffset: 1000, duration: 1.2, ease: 'power1.inOut' })
          .from(q('[data-signed]'), { scale: 0.6, opacity: 0, duration: 0.35, ease: 'back.out(2)' })
      }}
    >
      <div className="relative grid grid-cols-4 border-b border-border text-center text-[11px]">
        {scene.tabs.map((tab, index) => (
          <span
            key={tab}
            {...(index === active && { 'data-active-tab': true })}
            className={cn('truncate px-0.5 pb-2', index === active ? 'font-medium text-primary' : 'text-ink-muted')}
          >
            {tab}
          </span>
        ))}
        <span
          data-indicator
          className="absolute bottom-[-1px] left-0 h-[2px] w-1/4 rounded-full bg-primary"
          style={{ transform: `translateX(${active * 100}%)` }}
        />
      </div>
      <div data-doc className="mt-3">
        <p className="mb-2 flex items-center gap-2 font-medium">
          <FileText className="size-4 text-primary" />
          {scene.document}
        </p>
        <span className="mb-1.5 block h-1.5 w-full rounded-full bg-border" />
        <span className="mb-3 block h-1.5 w-4/5 rounded-full bg-border" />
        <div className="rounded-lg border border-dashed border-border-strong px-3 pt-1 pb-2">
          <p className="flex items-center gap-1 text-[10px] tracking-wide text-ink-muted uppercase">
            <PenLine className="size-3" />
            {scene.signLabel}
          </p>
          <svg viewBox="0 0 140 44" className="h-10 w-full text-ink" fill="none">
            <path
              data-signature
              d="M6 34c8-20 16-26 18-14s-6 18 0 10 10-22 16-16-4 16 4 12 8-14 14-10 0 12 8 8 10-10 16-8 4 8 12 4 14-8 22-6 10 4 16 2"
              pathLength={1000}
              strokeDasharray="1000"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
      <p
        data-signed
        className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-mint/40 px-3 py-1 text-[12px] font-medium"
      >
        <CircleCheck className="size-3.5 text-success" />
        {scene.signed}
      </p>
    </SceneFrame>
  )
}

/* 9. Reminders and follow-ups: notifications stack up on their own (Magic UI Animated List) */
function FollowupScene(props: SceneProps) {
  const scene = useScene('followup')
  const icons = [Bell, Pill, MessageCircleHeart]
  return (
    <SceneFrame {...props}>
      <AnimatedList delay={1000} startDelay={600} className="min-h-[204px]" itemClassName="px-0.5 pt-0.5 pb-2">
        {scene.notifications.map((notification, index) => {
          const NotificationIcon = icons[index] ?? Bell
          return (
            <div key={notification.title} className="flex items-start gap-3 rounded-xl bg-lavender p-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-primary shadow-card">
                <NotificationIcon className="size-4" />
              </span>
              <span>
                <span className="block text-[13px] font-medium">{notification.title}</span>
                <span className="block text-[12px] text-ink-muted">{notification.text}</span>
              </span>
            </div>
          )
        })}
      </AnimatedList>
    </SceneFrame>
  )
}

const scenes = {
  booking: BookingScene,
  questionnaire: QuestionnaireScene,
  kiosk: KioskScene,
  documentation: DocumentationScene,
  orders: OrdersScene,
  communication: CommunicationScene,
  invoicing: InvoicingScene,
  portal: PortalScene,
  followup: FollowupScene,
}

const tonesInOrder: SceneTone[] = ['mint', 'peach', 'cyan', 'lavender', 'mint', 'peach', 'cyan', 'pink', 'mint']

/** `index` is the step's place in the full visit (picks its colour); `lean` follows the visible layout. */
export function JourneyScene({ id, index, lean }: { id: string; index: number; lean: 'left' | 'right' }) {
  const Scene = scenes[id as keyof typeof scenes]
  if (!Scene) return null
  return <Scene tone={tonesInOrder[index % tonesInOrder.length]} lean={lean} />
}
