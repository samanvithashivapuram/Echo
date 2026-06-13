import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import ErrorCard from '../components/ErrorCard.jsx'
import Input from '../components/Input.jsx'
import Layout from '../components/Layout.jsx'
import LoadingCard from '../components/LoadingCard.jsx'
import PageTransition from '../components/PageTransition.jsx'
import TagInput from '../components/TagInput.jsx'
import { useEcho } from '../context/EchoContext.jsx'

const initialFormState = {
  fullName: '',
  role: '',
  collegeOrCompany: '',
  linkedin: '',
  github: '',
  portfolio: '',
  resumeText: '',
  interests: [],
  goals: [],
  sessionsAttended: [],
  questionsAsked: '',
}

const demoFormState = {
  fullName: 'Vikram Anand',
  role: 'AI Researcher',
  collegeOrCompany: 'IIT Delhi',
  linkedin: 'https://linkedin.com/in/vikram-anand-demo',
  github: 'https://github.com/vikram-anand-demo',
  portfolio: 'https://vikram-anand.dev',
  resumeText: 'AI Researcher focused on multi-agent systems and LLM guardrails. Previously built decentralized agent workflows and contributed to open-source agent frameworks.',
  interests: ['multi-agent systems', 'LLM safety', 'open source'],
  goals: ['find collaborators', 'see what students are building'],
  sessionsAttended: ['s1', 's2'],
  questionsAsked: 'How do you ensure agent reliability in production?',
}

function Register() {
  const navigate = useNavigate()
  const {
    demoMode,
    eventData,
    setCurrentParticipant,
    setDynamicProfile,
    setRecommendations,
    setIntroMessages,
  } = useEcho()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState(initialFormState)
  const [errors, setErrors] = useState({})

  const sessions = eventData?.event?.sessions ?? []

  const progressLabel = useMemo(() => `Step ${step} of 2`, [step])

  useEffect(() => {
    if (demoMode) {
      const frame = window.requestAnimationFrame(() => {
        setFormData(demoFormState)
        setErrors({})
        setStep(1)
      })

      return () => window.cancelAnimationFrame(frame)
    }

    return undefined
  }, [demoMode])

  function updateField(field, value) {
    setFormData((currentValue) => ({
      ...currentValue,
      [field]: value,
    }))
    setErrors((currentErrors) => ({
      ...currentErrors,
      [field]: '',
    }))
  }

  function validateStepOne() {
    const nextErrors = {}

    if (!formData.fullName.trim()) {
      nextErrors.fullName = 'Full Name is required.'
    }

    if (!formData.role.trim()) {
      nextErrors.role = 'Role is required.'
    }

    if (!formData.collegeOrCompany.trim()) {
      nextErrors.collegeOrCompany = 'College or Company is required.'
    }

    setErrors((currentErrors) => ({ ...currentErrors, ...nextErrors }))
    return Object.keys(nextErrors).length === 0
  }

  function validateStepTwo() {
    const nextErrors = {}

    if (formData.interests.length === 0) {
      nextErrors.interests = 'Add at least one interest.'
    }

    if (formData.goals.length === 0) {
      nextErrors.goals = 'Add at least one goal for the event.'
    }

    setErrors((currentErrors) => ({ ...currentErrors, ...nextErrors }))
    return Object.keys(nextErrors).length === 0
  }

  function handleNext() {
    if (validateStepOne()) {
      setStep(2)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!validateStepTwo()) {
      return
    }

    const participant = {
      id: `local-${Date.now()}`,
      name: formData.fullName.trim(),
      role: formData.role.trim(),
      college_or_company: formData.collegeOrCompany.trim(),
      interests: formData.interests,
      goals: formData.goals,
      linkedin: formData.linkedin.trim(),
      github: formData.github.trim(),
      portfolio: formData.portfolio.trim(),
      resume_text: formData.resumeText.trim(),
      questions_asked: formData.questionsAsked
        .split('\n')
        .map((question) => question.trim())
        .filter(Boolean),
      sessions_attended: formData.sessionsAttended,
      dynamic_profile: null,
    }

    setCurrentParticipant(participant)
    setDynamicProfile(null)
    setRecommendations(null)
    setIntroMessages({})
    navigate('/profile')
  }

  function toggleSession(sessionId) {
    const nextSessions = formData.sessionsAttended.includes(sessionId)
      ? formData.sessionsAttended.filter((id) => id !== sessionId)
      : [...formData.sessionsAttended, sessionId]

    updateField('sessionsAttended', nextSessions)
  }

  return (
    <Layout>
      <PageTransition className="flex min-h-[calc(100vh-4rem)] items-center justify-center py-12">
        {eventData?.loading ? (
          <div className="w-full max-w-[560px] space-y-4">
            <LoadingCard lines={4} />
            <LoadingCard lines={5} />
          </div>
        ) : null}

        {eventData?.error ? (
          <ErrorCard className="w-full max-w-[560px]" />
        ) : null}

        {!eventData?.loading && !eventData?.error ? (
          <Card className="w-full max-w-[560px]">
          <div className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-sm text-secondary">{progressLabel}</div>
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-10 rounded-full ${
                    step >= 1 ? 'bg-accent' : 'bg-border'
                  }`}
                />
                <span
                  className={`h-2 w-10 rounded-full ${
                    step >= 2 ? 'bg-accent' : 'bg-border'
                  }`}
                />
              </div>
            </div>
            <h1 className="text-3xl font-semibold text-primary">Join the Event</h1>
            <p className="mt-2 text-sm leading-6 text-secondary">
              ECHO will build your AI profile from this.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {step === 1 ? (
              <div className="space-y-5">
                <Field label="Full Name" error={errors.fullName}>
                  <Input
                    value={formData.fullName}
                    onChange={(event) =>
                      updateField('fullName', event.target.value)
                    }
                    autoComplete="name"
                    placeholder="Your name"
                  />
                </Field>

                <Field label="Role" error={errors.role}>
                  <Input
                    value={formData.role}
                    onChange={(event) => updateField('role', event.target.value)}
                    placeholder="ML Engineer, CS Student, Designer..."
                  />
                </Field>

                <Field
                  label="College or Company"
                  error={errors.collegeOrCompany}
                >
                  <Input
                    value={formData.collegeOrCompany}
                    onChange={(event) =>
                      updateField('collegeOrCompany', event.target.value)
                    }
                    placeholder="Where are you building from?"
                  />
                </Field>

                <Field label="LinkedIn URL" hint="optional">
                  <Input
                    value={formData.linkedin}
                    onChange={(event) =>
                      updateField('linkedin', event.target.value)
                    }
                    autoComplete="url"
                    placeholder="https://linkedin.com/in/..."
                  />
                </Field>

                <Field label="GitHub URL" hint="optional">
                  <Input
                    value={formData.github}
                    onChange={(event) =>
                      updateField('github', event.target.value)
                    }
                    autoComplete="url"
                    placeholder="https://github.com/..."
                  />
                </Field>

                <Field label="Portfolio or Website" hint="optional">
                  <Input
                    value={formData.portfolio}
                    onChange={(event) =>
                      updateField('portfolio', event.target.value)
                    }
                    autoComplete="url"
                    placeholder="https://..."
                  />
                </Field>

                <div className="pt-2">
                  <Button onClick={handleNext} className="px-6">
                    Next →
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <Field label="Interests" error={errors.interests}>
                  <TagInput
                    tags={formData.interests}
                    onChange={(value) => updateField('interests', value)}
                    placeholder="Type an interest and press Enter"
                  />
                </Field>

                <Field label="Goals for this event" error={errors.goals}>
                  <TagInput
                    tags={formData.goals}
                    onChange={(value) => updateField('goals', value)}
                    placeholder="What do you want to get out of today?"
                  />
                </Field>

                <Field label="Sessions attended">
                  <div className="flex flex-wrap gap-3">
                    {sessions.map((session) => {
                      const isSelected = formData.sessionsAttended.includes(
                        session.id,
                      )

                      return (
                        <button
                          key={session.id}
                          type="button"
                          onClick={() => toggleSession(session.id)}
                          className={[
                            'rounded-full border px-4 py-2 text-sm transition-colors duration-200',
                            isSelected
                              ? 'border-accent bg-accent/10 text-accent font-semibold'
                              : 'border-border bg-surface text-secondary hover:border-accent hover:text-primary',
                          ].join(' ')}
                        >
                          {session.title}
                        </button>
                      )
                    })}
                  </div>
                </Field>

                <Field
                  label="Questions you asked"
                  hint="optional — but this is how ECHO understands what you actually care about"
                >
                  <Input
                    as="textarea"
                    value={formData.questionsAsked}
                    onChange={(event) =>
                      updateField('questionsAsked', event.target.value)
                    }
                    placeholder="Any questions you raised during talks? Paste them here."
                  />
                </Field>

                <Field
                  label="Professional Bio or Resume Summary"
                  hint="optional — paste text to help ECHO match you with opportunities"
                >
                  <Input
                    as="textarea"
                    value={formData.resumeText}
                    onChange={(event) =>
                      updateField('resumeText', event.target.value)
                    }
                    placeholder="AI researcher, fullstack engineer, designer... paste bio or resume details here."
                  />
                </Field>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                  <Button variant="ghost" onClick={() => setStep(1)}>
                    ← Back
                  </Button>
                  <Button type="submit" fullWidth className="sm:max-w-[280px]">
                    Build my ECHO Profile →
                  </Button>
                </div>
              </div>
            )}
          </form>
          </Card>
        ) : null}
      </PageTransition>
    </Layout>
  )
}

function Field({ label, hint, error, children }) {
  return (
    <label className="block">
      <div className="mb-2 flex items-center gap-2 text-sm">
        <span className="text-primary">{label}</span>
        {hint ? <span className="text-secondary">{hint}</span> : null}
      </div>
      {children}
      {error ? <div className="mt-2 text-sm text-accent">{error}</div> : null}
    </label>
  )
}

export default Register
