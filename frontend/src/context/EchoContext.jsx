/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState } from 'react'

import useEventData from '../hooks/useEventData'

const EchoContext = createContext(null)

export function EchoProvider({ children }) {
  const eventData = useEventData()
  const [currentParticipant, setCurrentParticipant] = useState(null)
  const [dynamicProfile, setDynamicProfile] = useState(null)
  const [recommendations, setRecommendations] = useState(null)
  const [introMessages, setIntroMessages] = useState({})
  const [demoMode, setDemoMode] = useState(false)

  const value = useMemo(
    () => ({
      currentParticipant,
      setCurrentParticipant,
      dynamicProfile,
      setDynamicProfile,
      recommendations,
      setRecommendations,
      introMessages,
      setIntroMessages,
      demoMode,
      setDemoMode,
      eventData,
    }),
    [
      currentParticipant,
      dynamicProfile,
      recommendations,
      introMessages,
      demoMode,
      eventData,
    ],
  )

  return <EchoContext.Provider value={value}>{children}</EchoContext.Provider>
}

export function useEcho() {
  const context = useContext(EchoContext)

  if (context === null) {
    throw new Error('useEcho must be used within an EchoProvider')
  }

  return context
}
