import {
  Building2,
  CalendarDays,
  ChartLine,
  ClipboardList,
  Clock,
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
  tablet: TabletSmartphone,
  user: UserRound,
}

export function Icon({ name, ...props }: LucideProps & { name: string }) {
  const Component = icons[name] ?? Info
  return <Component aria-hidden="true" {...props} />
}
