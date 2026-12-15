import { CalendarDays, FolderHeart, House, MessageCircle, Pill, Activity, CalendarPlus, type LucideIcon } from 'lucide-react'
import type { Route } from '../../lib/router'

export interface NavItem {
  route: Route
  label: string
  short: string
  icon: LucideIcon
}

export const NAV: NavItem[] = [
  { route: '/', label: 'Home', short: 'Home', icon: House },
  { route: '/book', label: 'Book a visit', short: 'Book', icon: CalendarPlus },
  { route: '/appointments', label: 'Appointments', short: 'Visits', icon: CalendarDays },
  { route: '/vitals', label: 'Vitals', short: 'Vitals', icon: Activity },
  { route: '/medications', label: 'Medications', short: 'Meds', icon: Pill },
  { route: '/records', label: 'Records', short: 'Records', icon: FolderHeart },
  { route: '/messages', label: 'Messages', short: 'Messages', icon: MessageCircle },
]

export function navItem(route: Route): NavItem {
  return NAV.find((n) => n.route === route) ?? NAV[0]
}
