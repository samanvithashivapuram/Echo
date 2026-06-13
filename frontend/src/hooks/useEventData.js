import { useEffect, useState } from 'react'

function useEventData() {
  const [event, setEvent] = useState(null)
  const [participants, setParticipants] = useState([])
  const [speakers, setSpeakers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchEventData() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch('/api/event', {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('Failed to fetch event data.')
        }

        const payload = await response.json()
        setEvent(payload.event ?? null)
        setParticipants(payload.participants ?? [])
        setSpeakers(payload.speakers ?? [])
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError(fetchError.message || 'Unable to load event data.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchEventData()

    return () => controller.abort()
  }, [])

  return { event, participants, speakers, loading, error }
}

export default useEventData
