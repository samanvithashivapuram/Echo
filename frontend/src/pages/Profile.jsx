import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import Badge from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import ErrorCard from '../components/ErrorCard.jsx'
import Layout from '../components/Layout.jsx'
import LoadingCard from '../components/LoadingCard.jsx'
import PageTransition from '../components/PageTransition.jsx'
import { useEcho } from '../context/EchoContext.jsx'

const loadingMessages = [
  'Reading your profile...',
  'Understanding your goals...',
  'Building your ECHO identity...',
]

const signalConfig = {
  high: {
    dot: 'bg-green-400',
    text: 'Strong — based on your questions and sessions',
  },
  medium: {
    dot: 'bg-amber-400',
    text: 'Moderate — based on your interests and goals',
  },
  low: {
    dot: 'bg-secondary',
    text: 'Starting point — grows as you interact',
  },
}

function Profile() {
  const navigate = useNavigate()
  const {
    currentParticipant,
    dynamicProfile,
    setDynamicProfile,
    setRecommendations,
  } = useEcho()
  const [loading, setLoading] = useState(!dynamicProfile)
  const [profileError, setProfileError] = useState(false)
  const [matchError, setMatchError] = useState(false)
  const [loadingIndex, setLoadingIndex] = useState(0)
  const [matching, setMatching] = useState(false)

  useEffect(() => {
    if (!loading) {
      return undefined
    }

    const interval = window.setInterval(() => {
      setLoadingIndex((value) => (value + 1) % loadingMessages.length)
    }, 1400)

    return () => window.clearInterval(interval)
  }, [loading])

  const buildProfile = useCallback(async () => {
    if (!currentParticipant) {
      navigate('/register')
      return
    }

    setLoading(true)
    setProfileError(false)

    try {
      const response = await fetch('/api/profile/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          participant: currentParticipant,
        }),
      })

      const payload = await response.json()

      if (!response.ok || payload.error) {
        throw new Error(payload.message || 'AI is thinking. Please try again.')
      }

      setDynamicProfile(payload)
    } catch {
      setProfileError(true)
    } finally {
      setLoading(false)
    }
  }, [currentParticipant, navigate, setDynamicProfile])

  useEffect(() => {
    if (!currentParticipant) {
      navigate('/register')
      return
    }

    if (!dynamicProfile) {
      const timeoutId = window.setTimeout(() => {
        void buildProfile()
      }, 0)

      return () => window.clearTimeout(timeoutId)
    }

    return undefined
  }, [buildProfile, currentParticipant, dynamicProfile, navigate])

  async function handleFindConnections() {
    if (!currentParticipant || !dynamicProfile) {
      return
    }

    setMatching(true)
    setMatchError(false)

    try {
      setDynamicProfile(dynamicProfile)

      const response = await fetch('/api/match/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          participant: currentParticipant,
        }),
      })

      const payload = await response.json()

      if (!response.ok || payload.error) {
        throw new Error(payload.message || 'AI is thinking. Please try again.')
      }

      setRecommendations(payload)
      navigate('/recommendations')
    } catch {
      setMatchError(true)
    } finally {
      setMatching(false)
    }
  }

  const signal = useMemo(() => {
    if (!dynamicProfile?.observed_signal_weight) {
      return signalConfig.low
    }

    return (
      signalConfig[dynamicProfile.observed_signal_weight] ?? signalConfig.low
    )
  }, [dynamicProfile])

  if (!currentParticipant) {
    return (
      <Layout>
        <PageTransition className="flex min-h-[calc(100vh-4rem)] items-center justify-center py-8">
          <ErrorCard onRetry={() => navigate('/register')} className="max-w-xl" />
        </PageTransition>
      </Layout>
    )
  }

  return (
    <Layout>
      <PageTransition className="px-4 py-8 md:px-8">
        {loading ? (
          <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
            <div className="w-full max-w-2xl space-y-6 text-center">
              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                className="mx-auto h-16 w-16 rounded-full bg-accent/20 shadow-[0_0_40px_rgba(124,108,252,0.3)]"
              />
              <AnimatePresence mode="wait">
                <motion.div
                  key={loadingMessages[loadingIndex]}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="text-2xl font-semibold text-primary"
                >
                  {loadingMessages[loadingIndex]}
                </motion.div>
              </AnimatePresence>
              <div className="mx-auto max-w-xl">
                <LoadingCard lines={5} className="bg-white/5 backdrop-blur-md" />
              </div>
            </div>
          </div>
        ) : null}

        {profileError && !loading ? (
          <div className="mx-auto max-w-2xl">
            <ErrorCard onRetry={buildProfile} />
          </div>
        ) : null}

        {!loading && !profileError && dynamicProfile ? (
          <div className="mx-auto max-w-[680px] space-y-8">
            <Card className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-primary">
                  {currentParticipant.name}
                </h1>
                <p className="mt-2 text-sm text-secondary">
                  {currentParticipant.role} · {currentParticipant.college_or_company}
                </p>
              </div>

              <div className="space-y-3">
                <div className="text-sm font-medium text-secondary">
                  ECHO understands you as —
                </div>
                <p className="text-base italic leading-relaxed text-primary">
                  {dynamicProfile.summary}
                </p>
              </div>

              <div className="space-y-3">
                <div className="text-sm font-medium uppercase tracking-wide text-secondary">
                  Core themes
                </div>
                <div className="flex flex-wrap gap-2">
                  {(dynamicProfile.core_themes ?? []).map((theme) => (
                    <Badge key={theme} variant="accent">
                      {theme}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-sm font-medium uppercase tracking-wide text-secondary">
                  Expertise areas
                </div>
                <div className="flex flex-wrap gap-2">
                  {(dynamicProfile.expertise_areas ?? []).map((area) => (
                    <Badge key={area} variant="muted">
                      {area}
                    </Badge>
                  ))}
                </div>
              </div>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <Card className="space-y-3">
                <div className="text-sm font-medium uppercase tracking-wide text-secondary">
                  What you&apos;re looking for
                </div>
                <p className="text-base leading-relaxed text-primary">
                  {dynamicProfile.looking_for}
                </p>
              </Card>

              <Card className="space-y-3">
                <div className="text-sm font-medium uppercase tracking-wide text-secondary">
                  Observed signal strength
                </div>
                <div className="flex items-center gap-3 text-base leading-relaxed text-primary">
                  <span className={`h-3 w-3 rounded-full ${signal.dot}`} />
                  <span>{signal.text}</span>
                </div>
              </Card>
            </div>

            <section className="space-y-4">
              <div className="text-sm font-medium uppercase tracking-wide text-secondary">
                Someone could start a conversation with you by asking —
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {(dynamicProfile.conversation_starters ?? []).slice(0, 2).map((starter) => (
                  <Card key={starter} className="space-y-4">
                    <div className="text-2xl text-accent">&quot;</div>
                    <p className="text-base leading-relaxed text-primary">
                      {starter}
                    </p>
                  </Card>
                ))}
              </div>
            </section>

            <Button
              onClick={handleFindConnections}
              fullWidth
              disabled={matching}
              className="py-4 text-base"
            >
              {matching ? 'Finding your connections...' : 'Find my connections →'}
            </Button>

            {matchError ? <ErrorCard onRetry={handleFindConnections} /> : null}
          </div>
        ) : null}
      </PageTransition>
    </Layout>
  )
}

export default Profile
