import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { ensureSession } from '../lib/supabase'

export function useSession() {
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    let cancelled = false

    ensureSession()
      .then((s) => {
        if (!cancelled) setSession(s)
      })
      .catch((error) => console.log(error))

    return () => {
      cancelled = true
    }
  }, [])

  return session
}