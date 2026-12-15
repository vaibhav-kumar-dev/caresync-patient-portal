import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import type { Appointment, ChatMessage, DoseStatus, HealthRecord, VitalReading } from '../data/types'
import { seedAppointments, seedDoseLog, seedMessages, seedRecords } from '../data/seed'
import { generateVitals } from '../data/vitals'
import { STORAGE_PREFIX, usePersistentState } from '../lib/storage'
import { uid } from '../lib/random'

interface AppState {
  appointments: Appointment[]
  vitals: VitalReading[]
  doseLog: Record<string, DoseStatus>
  refillRequested: string[]
  records: HealthRecord[]
  messages: ChatMessage[]
  bookAppointment: (a: Omit<Appointment, 'id' | 'status'>) => Appointment
  rescheduleAppointment: (id: string, start: string) => void
  cancelAppointment: (id: string) => void
  addReading: (r: Omit<VitalReading, 'id'>) => void
  setDose: (key: string, status: DoseStatus | null) => void
  requestRefill: (medId: string) => void
  addRecord: (r: Omit<HealthRecord, 'id'>) => HealthRecord
  addMessage: (m: Omit<ChatMessage, 'id' | 'at'>) => void
  unread: number
  markChatSeen: () => void
  resetDemo: () => void
}

const Ctx = createContext<AppState | null>(null)

/** Seeded vitals are regenerated on load; only readings the user adds are stored. */
const BASE_VITALS = generateVitals()

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [appointments, setAppointments] = usePersistentState('appointments', seedAppointments)
  const [userVitals, setUserVitals] = usePersistentState<VitalReading[]>('vitals', () => [])
  const [doseLog, setDoseLog] = usePersistentState('doses', seedDoseLog)
  const [refillRequested, setRefillRequested] = usePersistentState<string[]>('refills', () => [])
  const [records, setRecords] = usePersistentState('records', seedRecords)
  const [messages, setMessages] = usePersistentState('messages', seedMessages)
  const [chatSeenAt, setChatSeenAt] = usePersistentState('chatSeen', () => seedMessages()[1].at)

  const unread = useMemo(() => messages.filter((m) => m.from === 'doctor' && m.at > chatSeenAt).length, [messages, chatSeenAt])
  const markChatSeen = useCallback(() => setChatSeenAt(new Date().toISOString()), [setChatSeenAt])

  const vitals = useMemo(
    () => [...BASE_VITALS, ...userVitals].sort((a, b) => a.date.localeCompare(b.date)),
    [userVitals],
  )

  const bookAppointment = useCallback(
    (a: Omit<Appointment, 'id' | 'status'>) => {
      const appt: Appointment = { ...a, id: uid('appt'), status: 'upcoming' }
      setAppointments((list) => [...list, appt])
      return appt
    },
    [setAppointments],
  )

  const rescheduleAppointment = useCallback(
    (id: string, start: string) => setAppointments((list) => list.map((a) => (a.id === id ? { ...a, start } : a))),
    [setAppointments],
  )

  const cancelAppointment = useCallback(
    (id: string) => setAppointments((list) => list.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a))),
    [setAppointments],
  )

  const addReading = useCallback(
    (r: Omit<VitalReading, 'id'>) => setUserVitals((list) => [...list, { ...r, id: uid('vital') }]),
    [setUserVitals],
  )

  const setDose = useCallback(
    (key: string, status: DoseStatus | null) =>
      setDoseLog((log) => {
        const next = { ...log }
        if (status) next[key] = status
        else delete next[key]
        return next
      }),
    [setDoseLog],
  )

  const requestRefill = useCallback(
    (medId: string) => setRefillRequested((ids) => (ids.includes(medId) ? ids : [...ids, medId])),
    [setRefillRequested],
  )

  const addRecord = useCallback(
    (r: Omit<HealthRecord, 'id'>) => {
      const rec: HealthRecord = { ...r, id: uid('rec') }
      setRecords((list) => [rec, ...list])
      return rec
    },
    [setRecords],
  )

  const addMessage = useCallback(
    (m: Omit<ChatMessage, 'id' | 'at'>) =>
      setMessages((list) => [...list, { ...m, id: uid('msg'), at: new Date().toISOString() }]),
    [setMessages],
  )

  const resetDemo = useCallback(() => {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(STORAGE_PREFIX) && k !== `${STORAGE_PREFIX}theme`)
      .forEach((k) => localStorage.removeItem(k))
    setAppointments(seedAppointments())
    setUserVitals([])
    setDoseLog(seedDoseLog())
    setRefillRequested([])
    setRecords(seedRecords())
    setMessages(seedMessages())
    setChatSeenAt(seedMessages()[1].at)
  }, [setAppointments, setUserVitals, setDoseLog, setRefillRequested, setRecords, setMessages, setChatSeenAt])

  const value = useMemo<AppState>(
    () => ({
      appointments, vitals, doseLog, refillRequested, records, messages,
      bookAppointment, rescheduleAppointment, cancelAppointment, addReading, setDose,
      requestRefill, addRecord, addMessage, unread, markChatSeen, resetDemo,
    }),
    [appointments, vitals, doseLog, refillRequested, records, messages, bookAppointment, rescheduleAppointment,
      cancelAppointment, addReading, setDose, requestRefill, addRecord, addMessage, unread, markChatSeen, resetDemo],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp(): AppState {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useApp must be used inside AppStoreProvider')
  return ctx
}
