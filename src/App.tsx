import { Suspense, lazy, useState, type ComponentType } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useHashRoute, type Route } from './lib/router'
import { useTheme } from './lib/theme'
import { AppStoreProvider, useApp } from './store/AppStore'
import { ToastProvider, useToast } from './store/Toasts'
import { Sidebar } from './components/layout/Sidebar'
import { TopBar } from './components/layout/TopBar'
import { BottomNav } from './components/layout/BottomNav'
import { DemoNote } from './components/layout/DemoNote'
import { Footer } from './components/layout/Footer'
import { Backdrop } from './components/layout/Backdrop'
import { useSpotlight } from './lib/spotlight'
import { ConfirmDialog } from './components/ui/ConfirmDialog'
import { HomePage } from './pages/HomePage'
import { BookPage } from './pages/BookPage'
import { AppointmentsPage } from './pages/AppointmentsPage'
import { MedicationsPage } from './pages/MedicationsPage'
import { RecordsPage } from './pages/RecordsPage'
import { MessagesPage } from './pages/MessagesPage'

// Charts (recharts) are only needed on the Vitals screen, so load them on demand.
const VitalsPage = lazy(() => import('./pages/VitalsPage').then((m) => ({ default: m.VitalsPage })))

function PageFallback() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading">
      <div className="skeleton h-9 w-48 rounded-xl" />
      <div className="skeleton h-28 rounded-3xl" />
      <div className="skeleton h-80 rounded-3xl" />
    </div>
  )
}

const PAGES: Record<Route, ComponentType> = {
  '/': HomePage,
  '/book': BookPage,
  '/appointments': AppointmentsPage,
  '/vitals': VitalsPage,
  '/medications': MedicationsPage,
  '/records': RecordsPage,
  '/messages': MessagesPage,
}

function Shell() {
  const route = useHashRoute()
  const { theme, toggle } = useTheme()
  const { resetDemo, unread } = useApp()
  const toast = useToast()
  const [confirmReset, setConfirmReset] = useState(false)
  useSpotlight()
  const Page = PAGES[route]

  return (
    <div className="relative isolate flex min-h-dvh">
      <Backdrop />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-lg"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Skip to content
      </a>
      <Sidebar route={route} unread={unread} onReset={() => setConfirmReset(true)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar route={route} theme={theme} onToggleTheme={toggle} onReset={() => setConfirmReset(true)} />
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 pt-4 pb-28 outline-none sm:px-6 lg:px-10 lg:pb-10">
          <DemoNote className="mb-5" />
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            >
              <Suspense fallback={<PageFallback />}>
                <Page />
              </Suspense>
            </motion.div>
          </AnimatePresence>
          <Footer />
        </main>
      </div>
      <BottomNav route={route} unread={unread} onReset={() => setConfirmReset(true)} />
      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset demo data?"
        body="This restores the sample appointments, readings, medication log, records and messages. Your theme choice is kept."
        confirmLabel="Reset data"
        cancelLabel="Cancel"
        onConfirm={() => {
          resetDemo()
          toast({ title: 'Demo data reset', body: 'Everything is back to the sample data.', tone: 'info' })
        }}
      />
    </div>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppStoreProvider>
        <ToastProvider>
          <Shell />
        </ToastProvider>
      </AppStoreProvider>
    </MotionConfig>
  )
}
