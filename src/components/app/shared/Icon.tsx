import {
  Building2,
  CalendarDays,
  CalendarPlus,
  CalendarX2,
  ChartLine,
  ClipboardList,
  Clock,
  FilePenLine,
  FileText,
  Info,
  KeyRound,
  Keyboard,
  LayoutDashboard,
  LogIn,
  MessagesSquare,
  Pill,
  ReceiptText,
  ShieldCheck,
  TabletSmartphone,
  UserRound,
  type LucideIcon,
  type LucideProps,
} from 'lucide-react'

/** JSON content refers to icons by name; this maps names to (tree-shaken) lucide components. */
const icons: Record<string, LucideIcon> = {
  building: Building2,
  calendar: CalendarDays,
  calendarPlus: CalendarPlus,
  calendarX: CalendarX2,
  chart: ChartLine,
  clipboard: ClipboardList,
  clock: Clock,
  file: FileText,
  key: KeyRound,
  keyboard: Keyboard,
  layout: LayoutDashboard,
  login: LogIn,
  messages: MessagesSquare,
  pill: Pill,
  receipt: ReceiptText,
  shield: ShieldCheck,
  signature: FilePenLine,
  tablet: TabletSmartphone,
  user: UserRound,
}

export function Icon({ name, ...props }: LucideProps & { name: string }) {
  const Component = icons[name] ?? Info
  return <Component aria-hidden="true" {...props} />
}
