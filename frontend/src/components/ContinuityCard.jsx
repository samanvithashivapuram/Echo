import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'

import Badge from './Badge.jsx'
import Button from './Button.jsx'
import Card from './Card.jsx'
import { useEcho } from '../context/EchoContext.jsx'

const typeStyles = {
  Individual: 'border-[#5b5ce6]/20 bg-[#5b5ce6]/5 text-[#5b5ce6]',
  Speaker: 'border-rose-500/20 bg-rose-500/5 text-rose-500',
  Group: 'border-emerald-500/20 bg-emerald-500/5 text-emerald-500',
}

function ContinuityCard({
  card,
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

  const badgeClass = typeStyles[card.type] ?? typeStyles.Individual

  return (
    <Card className="p-6 border border-border bg-surface shadow-premium hover:shadow-md transition-shadow duration-200 space-y-5">
      {/* Header and Type */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}>
            {card.type} Reconnect
          </span>
          <h3 className="text-lg font-bold text-primary tracking-tight">
            {card.title}
          </h3>
        </div>
      </div>

      {/* Description / Historical Context */}
      <div className="text-sm text-secondary space-y-1">
        <div className="text-[10px] font-bold uppercase tracking-wider text-secondary">
          Past Context
        </div>
        <p className="leading-relaxed text-primary">
          {card.description}
        </p>
      </div>

      {/* Future Context */}
      <div className="text-sm text-secondary space-y-1 bg-[#fafaf8] border border-border p-3.5 rounded-lg">
        <div className="text-[10px] font-bold uppercase tracking-wider text-[#5b5ce6]">
          Continuity Event Opt-in
        </div>
        <p className="leading-relaxed text-primary">
          {card.continuity_context}
        </p>
      </div>

      {/* Action Description */}
      <div className="text-xs text-secondary flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-[#5b5ce6]" />
        <span>Action: <strong>{card.suggested_action}</strong></span>
      </div>

      {/* Speaker connection visualizer (if Speaker card) */}
      {card.type === 'Speaker' && card.target_speaker ? (
        <div className="rounded-lg border border-border bg-[#fafaf8] p-4 flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-secondary">
              Talk Info
            </div>
            <div className="text-sm font-semibold text-primary">
              {card.target_speaker.name}
            </div>
            <div className="text-xs text-secondary italic">
              {card.target_speaker.topic}
            </div>
          </div>
          <Badge variant="muted">Speaker</Badge>
        </div>
      ) : null}

      {/* Group or Individual collaborator introduction block */}
      {card.target_participants && card.target_participants.length > 0 ? (
        <div className="space-y-3 pt-2">
          {card.target_participants.map((participant) => {
            const introState = introMessages[participant.id]
            const isCopied = copiedId === participant.id
            const fullParticipant = allParticipants.find((p) => p.id === participant.id)
            const linkedinUrl = fullParticipant?.linkedin

            return (
              <div
                key={participant.id}
                className="rounded-lg border border-border bg-[#fafaf8]/50 p-3.5 space-y-3.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-primary">
                      {participant.name}
                    </h4>
                    <p className="text-xs text-secondary mt-0.5">
                      {participant.role}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    onClick={() => onGenerateIntro(participant, `${card.description} ${card.continuity_context}`)}
                    disabled={introState?.loading}
                    className="py-1.5 px-3 text-xs bg-surface border-border hover:border-[#5b5ce6]"
                  >
                    {introState?.loading ? 'Writing...' : 'Draft Reconnection →'}
                  </Button>
                </div>

                {/* Reconnect Draft message rendering */}
                <AnimatePresence initial={false}>
                  {introState?.error ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-md border border-accent/20 bg-accent/5 p-3 text-xs text-primary">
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
                      <div className="space-y-3 rounded-lg border border-border bg-surface p-4">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-secondary">
                          AI Reconnection Draft
                        </div>
                        <blockquote className="border-l border-[#5b5ce6] pl-3 text-xs italic leading-relaxed text-primary">
                          {introState.data.message}
                        </blockquote>
                        <div className="text-[10px] text-secondary">
                          Subject: {introState.data.subject_line}
                        </div>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              onClick={() => handleCopy(participant.id, introState.data.message)}
                              className="px-3 py-1.5 text-xs bg-[#fafaf8]"
                            >
                              Copy Draft
                            </Button>
                            <Button
                              variant="ghost"
                              onClick={() => window.open(linkedinUrl, '_blank', 'noopener,noreferrer')}
                              disabled={!linkedinUrl}
                              className="px-3 py-1.5 text-xs bg-[#fafaf8]"
                            >
                              {linkedinUrl ? (
                                <span className="flex items-center">
                                  <svg className="mr-1.5 h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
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
                                className="text-xs text-accent font-semibold whitespace-nowrap"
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
      ) : null}
    </Card>
  )
}

export default ContinuityCard
