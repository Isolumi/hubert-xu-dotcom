'use client'

import { lazy, startTransition, Suspense, useState, useCallback } from 'react'
import ProfileScreen from '@/components/ProfileScreen'

const TUIScreen = lazy(() => import('@/components/TUIScreen'))

type Mode = 'profile-entrance' | 'profile' | 'interactive'

export default function HomeClient() {
  const [mode, setMode] = useState<Mode>('profile-entrance')

  const enterInteractive = useCallback(() => startTransition(() => setMode('interactive')), [])
  const exitInteractive = useCallback(() => setMode('profile'), [])

  return (
    <main>
      <Suspense fallback={null}>
        {mode === 'interactive' ? (
          <TUIScreen onExitInteractive={exitInteractive} />
        ) : (
          <ProfileScreen animateEntrance={mode === 'profile-entrance'} onEnterInteractive={enterInteractive} />
        )}
      </Suspense>
    </main>
  )
}
