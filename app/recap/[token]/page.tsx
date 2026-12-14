'use client'

import { useEffect, useState } from 'react'

type SharedRecap = {
  client: string
  period: string
  text: string
  journey: { title: string; date: string; before: string; after: string }[]
  photos: { name: string; src: string }[]
}

function fromBase64Url(value: string) {
  const base64 = value.replaceAll('-', '+').replaceAll('_', '/')
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
  return Uint8Array.from(atob(padded), (character) => character.charCodeAt(0))
}

export default function SharedRecapPage() {
  const [recap, setRecap] = useState<SharedRecap | null>(null)
  const [error, setError] = useState('Opening private recap…')

  useEffect(() => {
    const fragment = window.location.hash.slice(1)
    const [encodedKey, encodedIv, encodedData] = fragment.split('.')
    if (!encodedKey || !encodedIv || !encodedData) {
      setError('This private recap link is incomplete. Ask the sender to copy the full link again.')
      return
    }
    let cancelled = false
    const openRecap = async () => {
      try {
        const key = await crypto.subtle.importKey('raw', fromBase64Url(encodedKey), 'AES-GCM', false, ['decrypt'])
        const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64Url(encodedIv) }, key, fromBase64Url(encodedData))
        const data = JSON.parse(new TextDecoder().decode(decrypted)) as SharedRecap
        if (!cancelled) setRecap(data)
      } catch {
        if (!cancelled) setError('This recap link is invalid or has been changed. Ask the sender for a new link.')
      }
    }
    void openRecap()
    return () => { cancelled = true }
  }, [])

  if (!recap) return <main className="min-h-screen bg-background px-5 py-16 text-foreground"><section className="mx-auto max-w-2xl rounded-2xl border border-border bg-card p-8 shadow-sm"><p className="font-sans text-sm leading-relaxed text-muted-foreground" role="status">{error}</p></section></main>

  return <main className="min-h-screen bg-background px-5 py-12 text-foreground sm:py-20">
    <article className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
      <header className="mb-8 border-b border-border pb-6">
        <p className="font-sans text-xs font-semibold tracking-[0.18em] text-primary">ACADEMY OF STYLE</p>
        <p className="mt-5 font-sans text-sm text-muted-foreground">{recap.period} · Private style recap</p>
        <h1 className="mt-2 font-serif text-4xl leading-tight text-foreground sm:text-5xl">{recap.client}&apos;s style journey</h1>
      </header>
      <p className="whitespace-pre-wrap font-sans text-base leading-relaxed text-foreground">{recap.text}</p>
      {recap.journey.length > 0 && <section className="mt-10" aria-labelledby="journey-heading"><h2 id="journey-heading" className="font-serif text-2xl">Milestones</h2><ul className="mt-4 divide-y divide-border">{recap.journey.map((item, index) => <li key={`${item.title}-${item.date}-${index}`} className="py-4"><p className="font-sans text-xs text-muted-foreground">{item.date}</p><h3 className="mt-1 font-sans font-semibold">{item.title}</h3><p className="mt-1 font-sans text-sm leading-relaxed text-muted-foreground">{item.after}</p></li>)}</ul></section>}
      {recap.photos.length > 0 && <section className="mt-10" aria-labelledby="photos-heading"><h2 id="photos-heading" className="font-serif text-2xl">Style moments</h2><div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">{recap.photos.map((photo, index) => <figure key={`${photo.name}-${index}`} className="overflow-hidden rounded-xl border border-border"><img src={photo.src} alt={photo.name || `Style journey photo ${index + 1}`} className="aspect-[4/3] w-full object-cover" /><figcaption className="px-3 py-2 font-sans text-sm text-muted-foreground">{photo.name}</figcaption></figure>)}</div></section>}
      <footer className="mt-10 border-t border-border pt-5 font-sans text-xs leading-relaxed text-muted-foreground">This recap was shared as an encrypted link. Its contents are not stored on this website.</footer>
    </article>
  </main>
}
