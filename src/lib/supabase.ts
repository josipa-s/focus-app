import { createClient, type Session } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
)

let sessionPromise: Promise<Session> | null = null

export function ensureSession(): Promise<Session> {
  if (sessionPromise) return sessionPromise

  sessionPromise = (async () => {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    if (data.session) return data.session

    const { data: signedIn, error: signInError } =
      await supabase.auth.signInAnonymously()
    if (signInError) throw signInError
    if (!signedIn.session) throw new Error('Anonymous sign-in returned no session')
    return signedIn.session
  })()

  sessionPromise.catch(() => {
    sessionPromise = null
  })

  return sessionPromise
}