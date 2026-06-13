import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import Badge from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import ErrorCard from '../components/ErrorCard.jsx'
import ContinuityCard from '../components/ContinuityCard.jsx'
import Layout from '../components/Layout.jsx'
import LoadingCard from '../components/LoadingCard.jsx'
import MatchCard from '../components/MatchCard.jsx'
import OpportunityCard from '../components/OpportunityCard.jsx'
import PageTransition from '../components/PageTransition.jsx'
import { useEcho } from '../context/EchoContext.jsx'
import useIntroGenerator from '../hooks/useIntroGenerator'

function Recommendations() {
  const navigate = useNavigate()
  const { currentParticipant, eventData, recommendations, setRecommendations } = useEcho()
  const { introMessages, generateIntro } = useIntroGenerator()
  const [loadingMatches, setLoadingMatches] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [activeTab, setActiveTab] = useState('opportunities')

  const participantMap = useMemo(() => {
    const baseParticipants = eventData?.participants ?? []
    const collection = currentParticipant
      ? [...baseParticipants, currentParticipant]
      : baseParticipants

    return collection.reduce((accumulator, participant) => {
      accumulator[participant.id] = participant
      return accumulator
    }, {})
  }, [currentParticipant, eventData])

  const speaker = useMemo(() => {
    if (!recommendations?.speaker_match) {
      return null
    }

    return (eventData?.speakers ?? []).find(
      (item) => item.id === recommendations.speaker_match.id,
    )
  }, [eventData, recommendations])

  const participantMatches = recommendations?.participant_matches ?? []
  const opportunityCards = recommendations?.opportunity_cards ?? []
  const continuityCards = recommendations?.continuity_cards ?? []

  useEffect(() => {
    if (!currentParticipant || recommendations) {
      return
    }

    let isActive = true

    async function fetchRecommendations() {
      setLoadingMatches(true)
      setLoadError(false)

      try {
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

        if (isActive) {
          setRecommendations(payload)
        }
      } catch {
        if (isActive) {
          setLoadError(true)
        }
      } finally {
        if (isActive) {
          setLoadingMatches(false)
        }
      }
    }

    fetchRecommendations()

    return () => {
      isActive = false
    }
  }, [currentParticipant, recommendations, setRecommendations])

  if (!currentParticipant) {
    return (
      <Layout>
        <PageTransition className="px-4 py-8 md:px-8">
          <div className="mx-auto max-w-2xl">
            <ErrorCard onRetry={() => navigate('/register')} />
          </div>
        </PageTransition>
      </Layout>
    )
  }

  return (
    <Layout>
      <PageTransition className="mx-auto max-w-[760px] space-y-8 px-4 py-8 md:px-8">
        <section className="space-y-3">
          <h1 className="text-3xl font-bold text-primary tracking-tight">
            ECHO Intelligence Hub
          </h1>
          <p className="text-base leading-relaxed text-secondary">
            AI-driven dynamic opportunities and professional continuity reminders tailored to your event context.
          </p>
        </section>

        {eventData?.loading || loadingMatches ? (
          <div className="space-y-4">
            <LoadingCard lines={5} />
            <LoadingCard lines={5} />
            <LoadingCard lines={5} />
          </div>
        ) : null}

        {recommendations?.error || loadError ? (
          <ErrorCard onRetry={() => window.location.reload()} />
        ) : null}

        {!eventData?.loading && !loadingMatches && !recommendations && !loadError ? (
          <Card>
            <p className="text-base leading-relaxed text-primary">
              ECHO is still learning. Add more event context.
            </p>
          </Card>
        ) : null}

        {/* Tab Selection */}
        {!eventData?.loading && !loadingMatches && (opportunityCards.length > 0 || continuityCards.length > 0) ? (
          <div className="flex gap-4 border-b border-border">
            <button
              onClick={() => setActiveTab('opportunities')}
              className={`pb-3 text-sm font-semibold border-b-2 transition-all duration-200 ${
                activeTab === 'opportunities'
                  ? 'border-[#5b5ce6] text-[#5b5ce6]'
                  : 'border-transparent text-secondary hover:text-primary'
              }`}
            >
              Opportunities ({opportunityCards.length})
            </button>
            <button
              onClick={() => setActiveTab('continuity')}
              className={`pb-3 text-sm font-semibold border-b-2 transition-all duration-200 ${
                activeTab === 'continuity'
                  ? 'border-[#5b5ce6] text-[#5b5ce6]'
                  : 'border-transparent text-secondary hover:text-primary'
              }`}
            >
              Continuity Hub ({continuityCards.length})
            </button>
          </div>
        ) : null}

        {/* Render Opportunity Cards Tab */}
        {activeTab === 'opportunities' && opportunityCards.length > 0 ? (
          <section className="space-y-6">
            {opportunityCards.map((opportunity, index) => (
              <OpportunityCard
                key={index}
                opportunity={opportunity}
                introMessages={introMessages}
                onGenerateIntro={(participant, reasoning) => generateIntro(participant, reasoning)}
              />
            ))}
          </section>
        ) : null}

        {/* Render Continuity Cards Tab */}
        {activeTab === 'continuity' && continuityCards.length > 0 ? (
          <section className="space-y-6">
            {continuityCards.map((card, index) => (
              <ContinuityCard
                key={index}
                card={card}
                introMessages={introMessages}
                onGenerateIntro={(participant, reasoning) => generateIntro(participant, reasoning)}
              />
            ))}
          </section>
        ) : null}

        {/* Fallback to simple matching if no opportunity cards or continuity cards are present */}
        {opportunityCards.length === 0 && continuityCards.length === 0 && participantMatches.length > 0 ? (
          <section className="space-y-4">
            <div className="text-sm font-medium uppercase tracking-wide text-secondary">
              Participant matches
            </div>
            {participantMatches.map((match) => {
              const participant = participantMap[match.id] ?? {
                id: match.id,
                name: match.name,
                role: 'Participant',
                college_or_company: 'Event attendee',
              }

              return (
                <MatchCard
                  key={match.id}
                  participant={participant}
                  reasoning={match.reasoning}
                  sharedThemes={match.shared_themes ?? []}
                  conversationHook={match.conversation_hook}
                  introState={introMessages[match.id]}
                  onGenerateIntro={() => generateIntro(participant, match.reasoning)}
                />
              )
            })}
          </section>
        ) : null}

        {opportunityCards.length === 0 && continuityCards.length === 0 && recommendations?.speaker_match ? (
          <section className="space-y-4">
            <div className="text-sm font-medium uppercase tracking-wide text-secondary">
              Speaker match
            </div>
            <Card className="space-y-5">
              <Badge variant="muted">Speaker connection</Badge>
              <div>
                <h2 className="text-2xl font-semibold text-primary">
                  {recommendations.speaker_match.name}
                </h2>
                <p className="mt-2 text-sm text-secondary">
                  {speaker?.session_title ?? 'Featured session'}
                </p>
              </div>
              <p className="text-base leading-relaxed text-primary">
                {recommendations.speaker_match.reasoning}
              </p>
              <div className="rounded-lg border border-accent/20 bg-accent/10 p-4">
                <div className="text-xs uppercase tracking-wide text-secondary">
                  You could ask them —
                </div>
                <p className="mt-2 text-base leading-relaxed text-primary">
                  {recommendations.speaker_match.suggested_question}
                </p>
              </div>
            </Card>
          </section>
        ) : null}

        <Button onClick={() => navigate('/graph')} className="px-6 py-4 text-base">
          See the full community →
        </Button>
      </PageTransition>
    </Layout>
  )
}

export default Recommendations
