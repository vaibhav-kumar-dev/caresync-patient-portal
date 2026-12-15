import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Info, SendHorizontal } from 'lucide-react'
import { useApp } from '../store/AppStore'
import { CARE_DOCTOR_ID, doctorById } from '../data/clinic'
import { DEFAULT_REPLY, DOCTOR_REPLIES } from '../data/seed'
import { dayKey, fmt, relativeDay } from '../lib/date'
import { PageHeader } from '../components/ui/PageHeader'
import { DoctorAvatar } from '../components/illustrations/DoctorAvatar'
import { cn } from '../lib/cn'

const SUGGESTIONS = ['Can I get a refill?', 'Question about my lab results', 'I need to reschedule', 'Thank you!']

function replyFor(text: string): string {
  return DOCTOR_REPLIES.find((r) => r.match.test(text))?.text ?? DEFAULT_REPLY
}

function TypingDots() {
  return (
    <span className="flex items-center gap-1 px-1 py-1" aria-label="Doctor is typing" role="status">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-2 rounded-full bg-slate-400 dark:bg-slate-500"
          animate={{ y: [0, -5, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  )
}

export function MessagesPage() {
  const { messages, addMessage, markChatSeen } = useApp()
  const doctor = doctorById(CARE_DOCTOR_ID)!
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const [error, setError] = useState('')
  const scroller = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  useEffect(() => {
    markChatSeen()
  }, [messages.length, markChatSeen])

  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages.length, typing])

  useEffect(() => {
    const list = timers.current
    return () => list.forEach((t) => window.clearTimeout(t))
  }, [])

  const send = (raw: string) => {
    const value = raw.trim()
    if (!value) {
      setError('Type a message first.')
      return
    }
    setError('')
    addMessage({ from: 'me', text: value })
    setText('')
    timers.current.push(window.setTimeout(() => setTyping(true), 600))
    timers.current.push(
      window.setTimeout(() => {
        setTyping(false)
        addMessage({ from: 'doctor', text: replyFor(value) })
      }, 2300),
    )
  }

  let lastDay = ''

  return (
    <div>
      <PageHeader title="Messages" subtitle="Secure messaging with your care team — in this demo, replies are automatic canned text." />
      <section className="card flex h-[calc(100dvh-20rem)] min-h-[26rem] flex-col overflow-hidden lg:h-[calc(100dvh-18rem)]" aria-label={`Conversation with ${doctor.name}`}>
        <header className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 sm:px-6 dark:border-white/5">
          <div className="relative">
            <DoctorAvatar doctor={doctor} className="size-11" />
            <span className="absolute -right-0.5 -bottom-0.5 size-3.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-ink-900" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold text-slate-900 dark:text-white">{doctor.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{typing ? 'typing…' : `${doctor.title} · demo auto-replies`}</p>
          </div>
        </header>

        <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite">
          <div className="mx-auto flex max-w-md items-start gap-2 rounded-2xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            Doctor replies here are pre-written demo text. Do not send real health information; for anything urgent contact your local emergency number.
          </div>
          {messages.map((m) => {
            const d = new Date(m.at)
            const key = dayKey(d)
            const showDay = key !== lastDay
            lastDay = key
            const mine = m.from === 'me'
            return (
              <div key={m.id}>
                {showDay && (
                  <p className="my-4 text-center text-[11px] font-semibold tracking-wide text-slate-400 uppercase">{relativeDay(d)}</p>
                )}
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                  className={cn('flex items-end gap-2', mine ? 'justify-end' : 'justify-start')}
                  style={{ transformOrigin: mine ? 'bottom right' : 'bottom left' }}
                >
                  {!mine && <DoctorAvatar doctor={doctor} className="size-7 rounded-lg" />}
                  <div
                    className={cn(
                      'max-w-[80%] rounded-3xl px-4 py-2.5 text-sm leading-relaxed sm:max-w-[65%]',
                      mine ? 'rounded-br-lg bg-brand-600 text-white dark:bg-brand-500 dark:text-ink-950' : 'rounded-bl-lg bg-slate-100 text-slate-800 dark:bg-ink-800 dark:text-slate-100',
                    )}
                  >
                    {m.text}
                    <span className={cn('mt-1 block text-[10px]', mine ? 'text-white/70 dark:text-ink-950/60' : 'text-slate-400')}>{fmt.time(d)}</span>
                  </div>
                </motion.div>
              </div>
            )
          })}
          <AnimatePresence>
            {typing && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} className="flex items-end gap-2">
                <DoctorAvatar doctor={doctor} className="size-7 rounded-lg" />
                <div className="rounded-3xl rounded-bl-lg bg-slate-100 px-4 py-3 dark:bg-ink-800">
                  <TypingDots />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="border-t border-slate-100 p-3 sm:p-4 dark:border-white/5">
          <div className="mb-2 flex gap-2 overflow-x-auto no-scrollbar">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                disabled={typing}
                className="focus-ring shrink-0 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-brand-400 hover:text-brand-700 disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:text-brand-300"
              >
                {s}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(text)
            }}
            className="flex items-end gap-2"
          >
            <label htmlFor="msg" className="sr-only">
              Message {doctor.name}
            </label>
            <textarea
              id="msg"
              rows={1}
              value={text}
              maxLength={500}
              onChange={(e) => {
                setText(e.target.value)
                if (error) setError('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  send(text)
                }
              }}
              placeholder="Write a message…"
              aria-invalid={!!error}
              aria-describedby={error ? 'msg-err' : undefined}
              className="field max-h-32 min-h-11 resize-none py-2.5"
            />
            <motion.button
              type="submit"
              whileTap={{ scale: 0.9 }}
              aria-label="Send message"
              className="focus-ring grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-600 text-white shadow-md shadow-brand-600/25 transition hover:bg-brand-700 dark:bg-brand-500 dark:text-ink-950"
            >
              <SendHorizontal className="size-5" />
            </motion.button>
          </form>
          {error && (
            <p id="msg-err" role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}
        </div>
      </section>
    </div>
  )
}
