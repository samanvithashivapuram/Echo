import { motion } from 'framer-motion'

import { useEcho } from '../context/EchoContext.jsx'

function Layout({ children }) {
  const { eventData, demoMode, setDemoMode } = useEcho()
  const eventName = eventData?.event?.name ?? 'Loading event...'

  return (
    <div className="min-h-screen bg-background text-primary">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 md:px-8">
          <div className="text-lg font-semibold tracking-[0.18em] text-accent">
            ECHO
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-sm text-secondary md:block">{eventName}</div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setDemoMode((value) => !value)}
              className={[
                'rounded-full border px-3 py-1 text-xs transition-colors duration-200',
                demoMode
                  ? 'border-accent/30 bg-accent/20 text-accent'
                  : 'border-border bg-surface text-secondary',
              ].join(' ')}
            >
              Demo Mode
            </motion.button>
          </div>
        </div>
      </header>
      <main className="mx-auto min-h-screen w-full max-w-7xl px-6 pb-12 pt-16 md:px-8">
        {children}
      </main>
    </div>
  )
}

export default Layout
