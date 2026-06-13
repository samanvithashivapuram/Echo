import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'

import Badge from './Badge.jsx'
import Button from './Button.jsx'
import Card from './Card.jsx'
import { useEcho } from '../context/EchoContext.jsx'

const typeBadgeStyles = {
  Collaboration: 'bg-[#5b5ce6]/10 text-[#5b5ce6]',
  Project: 'bg-amber-500/10 text-amber-600',
  Research: 'bg-cyan-500/10 text-cyan-600',
  Community: 'bg-rose-500/10 text-rose-600',
  Idea: 'bg-emerald-500/10 text-emerald-600',
}

function OpportunityCard({
  opportunity,
  introMessages = {},
  onGenerateIntro,
}) {
  const [copiedId, setCopiedId] = useState(null)
  const { eventData, currentParticipant } = useEcho()

  const allParticipants = [
    ...(eventData?.participants ?? []),
    ...(currentParticipant ? [currentParticipant] : []),
  ]

  async function handleCopy(participantId, message) {
    await navigator.clipboard.writeText(message)
    setCopiedId(participantId)
    window.setTimeout(() => setCopiedId(null), 1500)
  }

  const badgeClass = typeBadgeStyles[opportunity.type] ?? typeBadgeStyles.Collaboration

  return (
    <Card className="p-0 border border-border bg-surface shadow-premium hover:shadow-md transition-shadow duration-200 overflow-hidden rounded-2xl">
      {/* Wallet Card Header Block */}
      <div className="bg-[#171717] text-white p-5 space-y-2 flex items-center justify-between">
        <div className="space-y-1">
          <span className={`inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${badgeClass}`}>
            {opportunity.type}
          </span>
          <h3 className="text-lg font-bold tracking-tight text-white">
            {opportunity.title}
          </h3>
        </div>
        <div className="text-[10px] uppercase font-bold tracking-widest text-[#737373]">
          ECHO PASS
        </div>
      </div>

      {/* Wallet Segment - Description */}
      <div className="p-5 space-y-4">
        <p className="text-sm text-[#171717]/90 leading-relaxed font-normal">
          {opportunity.description}
        </p>

        {/* Themes segment */}
        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          {opportunity.shared_themes.map((theme) => (
            <Badge key={theme} variant="muted">
              {theme}
            </Badge>
          ))}
        </div>

        {/* Why it exists segment */}
        <div className="bg-[#fafaf8] border border-border rounded-xl p-4 space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#737373]">
            Opportunity Insight
          </div>
          <p className="text-xs text-primary leading-relaxed">
            {opportunity.why_it_exists}
          </p>
        </div>

        {/* Segment Grid: Starters & Actions */}
        <div className="grid grid-cols-2 border-t border-border pt-4 divide-x divide-border">
          <div className="pr-3 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-secondary">
              Icebreaker Starter
            </div>
            <p className="text-xs text-primary leading-relaxed italic">
              &quot;{opportunity.conversation_starter}&quot;
            </p>
          </div>

          <div className="pl-3 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-secondary">
              Next Action
            </div>
            <p className="text-xs text-primary leading-relaxed font-semibold">
              {opportunity.suggested_next_action}
            </p>
          </div>
        </div>

        {/* Speaker Connection segment */}
        {opportunity.speaker_involved ? (
          <div className="border-t border-border pt-4 flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                Linked Session
              </div>
              <div className="text-xs font-semibold text-primary">
                {opportunity.speaker_involved.name}
              </div>
              <div className="text-[10px] text-secondary italic">
                &quot;{opportunity.speaker_involved.session}&quot;
              </div>
            </div>
            <span className="text-[10px] font-bold bg-rose-500/10 text-rose-500 border border-rose-500/10 px-2 py-0.5 rounded">
              SPEAKER
            </span>
          </div>
        ) : null}

        {/* Collaborators segment */}
        <div className="border-t border-border pt-4 space-y-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-secondary">
            Potential Collaborators
          </div>

          <div className="space-y-3">
            {opportunity.participants_involved.map((participant) => {
              const introState = introMessages[participant.id]
              const isCopied = copiedId === participant.id
              const fullParticipant = allParticipants.find((p) => p.id === participant.id)
              const linkedinUrl = fullParticipant?.linkedin

              return (
                <div
                  key={participant.id}
                  className="rounded-xl border border-border bg-[#fafaf8]/50 p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-bold text-primary">
                        {participant.name}
                      </h4>
                      <p className="text-[10px] text-secondary mt-0.5">
                        {participant.role}
                      </p>
                    </div>

                    <Button
                      variant="ghost"
                      onClick={() => onGenerateIntro(participant, opportunity.why_it_exists)}
                      disabled={introState?.loading}
                      className="py-1 px-2.5 text-[10px] bg-surface hover:text-[#5b5ce6] hover:border-[#5b5ce6]"
                    >
                      {introState?.loading ? 'Writing...' : 'Introduce us →'}
                    </Button>
                  </div>

                  {/* Intro message rendering */}
                  <AnimatePresence initial={false}>
                    {introState?.error ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="rounded border border-accent/20 bg-accent/5 p-2.5 text-[10px] text-primary">
                          ECHO couldn&apos;t connect to AI right now. Please try again.
                        </div>
                      </motion.div>
                    ) : null}

                    {introState?.data?.message ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden pt-1"
                      >
                        <div className="space-y-2.5 rounded-lg border border-border bg-surface p-3">
                          <div className="text-[9px] font-bold uppercase tracking-wider text-secondary">
                            AI Message Draft
                          </div>
                          <blockquote className="border-l border-accent pl-2.5 text-[11px] italic leading-relaxed text-primary">
                            {introState.data.message}
                          </blockquote>
                          <div className="text-[9px] text-secondary">
                            Subject: {introState.data.subject_line}
                          </div>
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-0.5">
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                onClick={() => handleCopy(participant.id, introState.data.message)}
                                className="px-2.5 py-1 text-[10px] bg-[#fafaf8]"
                              >
                                Copy Draft
                              </Button>
                              <Button
                                variant="ghost"
                                onClick={() => window.open(linkedinUrl, '_blank', 'noopener,noreferrer')}
                                disabled={!linkedinUrl}
                                className="px-2.5 py-1 text-[10px] bg-[#fafaf8]"
                              >
                                {linkedinUrl ? (
                                  <span className="flex items-center">
                                    <svg className="mr-1.5 h-3 w-3 fill-current" viewBox="0 0 24 24">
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
                              {isCopied ? (
                                <motion.span
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  className="text-[10px] text-accent font-semibold whitespace-nowrap"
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
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </Card>
  )
}

export default OpportunityCard
