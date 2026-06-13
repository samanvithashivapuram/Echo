import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'

import Badge from './Badge.jsx'
import Button from './Button.jsx'
import Card from './Card.jsx'

function MatchCard({
  participant,
  reasoning,
  sharedThemes,
  conversationHook,
  introState,
  onGenerateIntro,
}) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    if (!introState?.data?.message) {
      return
    }

    await navigator.clipboard.writeText(introState.data.message)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Card className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-xl font-semibold text-primary">{participant.name}</h3>
          <p className="mt-1 text-sm text-secondary">
            {participant.role} · {participant.college_or_company}
          </p>
        </div>
        <div className="text-xs uppercase tracking-wide text-secondary">
          Why ECHO matched you
        </div>
      </div>

      <div className="border-l-2 border-accent pl-4 text-base leading-relaxed text-primary">
        {reasoning}
      </div>

      <div className="space-y-3">
        <div className="text-xs uppercase tracking-wide text-secondary">
          Shared themes —
        </div>
        <div className="flex flex-wrap gap-2">
          {sharedThemes.map((theme) => (
            <Badge key={theme} variant="accent">
              {theme}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-xs uppercase tracking-wide text-secondary">
          💡 You could talk about —
        </div>
        <p className="text-base italic leading-relaxed text-primary">
          {conversationHook}
        </p>
      </div>

      <Button
        variant="ghost"
        onClick={() => onGenerateIntro(participant)}
        disabled={introState?.loading}
      >
        {introState?.loading ? 'Writing your intro...' : 'Generate introduction →'}
      </Button>

      <AnimatePresence initial={false}>
        {introState?.error ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-lg border border-accent/20 bg-accent/10 p-4 text-sm text-primary">
              ECHO couldn&apos;t connect to AI right now. Please try again.
            </div>
          </motion.div>
        ) : null}

        {introState?.data?.message ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="space-y-4 rounded-xl border border-border bg-background/60 p-5">
              <div className="text-xs uppercase tracking-wide text-secondary">
                Your introduction message —
              </div>
              <blockquote className="border-l-2 border-accent pl-4 text-base italic leading-relaxed text-primary">
                {introState.data.message}
              </blockquote>
              <div className="text-sm text-secondary">
                Subject: {introState.data.subject_line}
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex items-center gap-3">
                  <Button variant="ghost" onClick={handleCopy}>
                    Copy Draft
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => window.open(participant.linkedin, '_blank', 'noopener,noreferrer')}
                    disabled={!participant.linkedin}
                  >
                    {participant.linkedin ? (
                      <span className="flex items-center">
                        <svg className="mr-2 h-4 w-4 fill-current" viewBox="0 0 24 24">
                          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                        </svg>
                        Message on LinkedIn
                      </span>
                    ) : (
                      'LinkedIn unavailable'
                    )}
                  </Button>
                </div>
                <AnimatePresence>
                  {copied ? (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-sm text-accent whitespace-nowrap"
                    >
                      Copied!
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Card>
  )
}

export default MatchCard
