import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

import Badge from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import Layout from '../components/Layout.jsx'
import PageTransition from '../components/PageTransition.jsx'
import { useEcho } from '../context/EchoContext.jsx'

const howItWorksCards = [
  {
    icon: '01',
    title: 'Register',
    description: "Tell ECHO who you are and what you're here for.",
  },
  {
    icon: '02',
    title: 'AI Profiles',
    description:
      'ECHO builds a dynamic profile from your inputs and event context.',
  },
  {
    icon: '03',
    title: 'Connect',
    description:
      'Receive meaningful recommendations with human reasoning — not scores.',
  },
]

function Landing() {
  const navigate = useNavigate()
  const { eventData } = useEcho()

  const event = eventData?.event
  const participants = eventData?.participants ?? []
  const speakers = eventData?.speakers ?? []
  const tracks = event?.tracks ?? []

  return (
    <Layout>
      <PageTransition className="flex min-h-[calc(100vh-4rem)] flex-col justify-between">
        <div className="flex flex-1 flex-col justify-center py-12">
          <section className="mx-auto flex w-full max-w-5xl flex-col items-center text-center">
            <Badge variant="accent" className="mb-6">
              Build with TRAE · Delhi · June 2026
            </Badge>
            <h1 className="max-w-4xl text-4xl font-bold leading-tight text-primary md:text-6xl">
              AI remembers the{' '}
              <span className="text-accent">conversations</span>
              <br />
              that build communities.
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-secondary">
              ECHO is an AI memory layer for events. It connects people not by
              what they claim, but by what they actually care about.
            </p>
            <Button
              onClick={() => navigate('/register')}
              className="mt-8 px-6 py-3 text-base"
            >
              Enter the Event →
            </Button>
          </section>

          <motion.section
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: 0.12,
                  delayChildren: 0.15,
                },
              },
            }}
            className="mx-auto mt-20 grid w-full max-w-6xl gap-4 md:grid-cols-3"
          >
            {howItWorksCards.map((card) => (
              <motion.div
                key={card.title}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 },
                }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                whileHover={{ y: -4 }}
              >
                <Card className="h-full">
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-accent/20 bg-accent/10 text-sm font-semibold text-accent">
                    {card.icon}
                  </div>
                  <h2 className="text-xl font-semibold text-primary">
                    {card.title}
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-secondary">
                    {card.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </motion.section>
        </div>

        <div className="-mx-6 mt-8 border-t border-border bg-surface md:-mx-8">
          <div className="px-6 py-3 text-center text-sm text-secondary md:px-8">
            Currently loaded: {event?.name ?? 'Loading event'} ·{' '}
            {speakers.length} speakers · {participants.length} participants ·{' '}
            {tracks.length} tracks
          </div>
        </div>
      </PageTransition>
    </Layout>
  )
}

export default Landing
