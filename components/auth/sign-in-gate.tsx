'use client'

/**
 * Sends anyone who hasn't signed in to /sign-in. Flow only, no real authentication:
 * the sign-in page stores a small session marker in localStorage ("Keep me signed in")
 * or sessionStorage. Replace with the real backend session later.
 */

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

export const SESSION_KEY = 'aos-team-session'

export function hasSession() {
  try {
    return !!(window.localStorage.getItem(SESSION_KEY) || window.sessionStorage.getItem(SESSION_KEY))
  } catch {
    return true // storage blocked: don't lock the team out of a preview
  }
}

export function signOut() {
  try {
    window.localStorage.removeItem(SESSION_KEY)
    window.sessionStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore
  }
}

export function SignInGate({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [ok, setOk] = useState(false)

  useEffect(() => {
    if (hasSession()) setOk(true)
    else router.replace(`/sign-in?next=${encodeURIComponent((pathname || '/') + window.location.search)}`)
  }, [router, pathname])

  if (!ok) return null
  return <>{children}</>
}
