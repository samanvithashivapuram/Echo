import { useCallback } from 'react'

import { useEcho } from '../context/EchoContext.jsx'

function useIntroGenerator() {
  const { currentParticipant, introMessages, setIntroMessages } = useEcho()

  const generateIntro = useCallback(
    async (toParticipant, reasoning) => {
      if (!currentParticipant || !toParticipant?.id) {
        return
      }

      setIntroMessages((currentValue) => ({
        ...currentValue,
        [toParticipant.id]: {
          ...(currentValue[toParticipant.id] ?? {}),
          loading: true,
          error: false,
        },
      }))

      try {
        const response = await fetch('/api/intro/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from_participant: currentParticipant,
            to_participant: toParticipant,
            reasoning,
          }),
        })

        const payload = await response.json()

        if (!response.ok || payload.error) {
          throw new Error(payload.message || 'AI is thinking. Please try again.')
        }

        setIntroMessages((currentValue) => ({
          ...currentValue,
          [toParticipant.id]: {
            loading: false,
            error: false,
            data: payload,
          },
        }))
      } catch {
        setIntroMessages((currentValue) => ({
          ...currentValue,
          [toParticipant.id]: {
            ...(currentValue[toParticipant.id] ?? {}),
            loading: false,
            error: true,
          },
        }))
      }
    },
    [currentParticipant, setIntroMessages],
  )

  return {
    introMessages,
    generateIntro,
  }
}

export default useIntroGenerator
