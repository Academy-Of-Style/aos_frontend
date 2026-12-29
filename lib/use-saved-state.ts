'use client'

import { useEffect, useState } from 'react'

/** State kept in this browser. Preview only: replace with the API when the backend exists. */
export function useSavedState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(key)
      if (saved) setValue(JSON.parse(saved) as T)
    } catch {}
    setLoaded(true)
  }, [key])
  useEffect(() => {
    if (!loaded) return // never overwrite saved data before it has been read
    try { window.localStorage.setItem(key, JSON.stringify(value)) } catch {}
  }, [key, value, loaded])
  return [value, setValue] as const
}
