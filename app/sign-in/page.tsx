'use client'

/**
 * AOS team sign-in. Flow only, no real authentication yet:
 * any email and password lets you in, and the session lives in sessionStorage
 * (see components/auth/sign-in-gate.tsx). Clients never sign in.
 */

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import { PondRipple, type PondRippleHandle } from '@/components/auth/pond-ripple'
import { SESSION_KEY } from '@/components/auth/sign-in-gate'
import { findAccount } from '@/components/auth/team-accounts'
import styles from './sign-in.module.css'

const COVER = '/auth/certificate-cover.jpg'

export default function SignInPage() {
  const router = useRouter()
  const panelRef = useRef<HTMLElement>(null)
  const rippleRef = useRef<PondRippleHandle>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [entering, setEntering] = useState(false)
  const [showReset, setShowReset] = useState(false)
  const [welcome, setWelcome] = useState('')
  const passwordRef = useRef<HTMLInputElement>(null)

  // Arriving from Request access: fill the email and say the account is ready.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const fromQuery = q.get('email')
    if (fromQuery) setEmail(fromQuery)
    if (q.get('registered')) {
      const account = fromQuery ? findAccount(fromQuery) : null
      setWelcome(`Your account is ready${account ? `, ${account.firstName}` : ''}. Sign in with your new password to enter the workspace.`)
      passwordRef.current?.focus()
    }
  }, [])

  const enter = (from: HTMLElement | null, method: 'password' | 'google') => {
    setEntering(true)
    const r = from?.getBoundingClientRect()
    if (r) rippleRef.current?.splash(r.left + r.width / 2, r.top + r.height / 2, 9)
    try {
      const store = remember ? window.localStorage : window.sessionStorage
      store.setItem(SESSION_KEY, JSON.stringify({ email: email.trim() || 'team@academyofstyle.co.ke', method, at: new Date().toISOString() }))
    } catch {
      // storage can be unavailable (private mode); the flow still continues
    }
    const next = new URLSearchParams(window.location.search).get('next')
    const target = next && next.startsWith('/') && !next.startsWith('//') ? next : '/'
    window.setTimeout(() => router.push(target), 900)
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (entering) return
    if (!email.trim() || !password) {
      setError('Enter your email and password to continue.')
      return
    }
    setError('')
    const button = e.currentTarget.querySelector<HTMLElement>('button[type="submit"]')
    enter(button, 'password')
  }

  const onGoogle = (e: MouseEvent<HTMLButtonElement>) => {
    if (!entering) enter(e.currentTarget, 'google')
  }

  return (
    <main className={styles.page} data-entering={entering || undefined}>
      <PondRipple ref={rippleRef} panelRef={panelRef} imageSrc={COVER} objectPosition={[0.5, 0]} />

      <section ref={panelRef} aria-label="Academy of Style" className={styles.cover}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={COVER}
          alt="Academy of Style certificate cover: two tailored suits on mannequins over deep green, with a gold sweep"
          className={styles.coverImage}
        />
        <p className={styles.tagline}>Personal Style · Education · Transformation</p>
      </section>

      <section className={styles.formSide}>
        <div className={styles.pattern} aria-hidden="true" />
        <div className={styles.goldBar} aria-hidden="true" />

        <form className={styles.form} onSubmit={onSubmit} noValidate>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/aos-logo-green.png" alt="Academy of Style" className={styles.logo} />

          <div className={styles.intro}>
            <p className={styles.eyebrow}>
              <span aria-hidden="true" className={styles.rule} />
              Welcome back
            </p>
            <h1 className={styles.title}>
              Enter the <em>Academy</em>
            </h1>
            <p className={styles.lede}>
              The AOS team workspace: clients, frameworks, wardrobes and lookbooks in one private place. Clients don&apos;t
              sign in; their lookbooks reach them by email or WhatsApp.
            </p>
          </div>

          {welcome && (
            <p className={styles.welcome} role="status">
              {welcome}
            </p>
          )}

          <div className={styles.fields}>
            <label className={styles.label}>
              Email
              <input
                type="email"
                autoComplete="email"
                placeholder="you@academyofstyle.co.ke"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.input}
                aria-invalid={!!error && !email.trim()}
              />
            </label>
            <label className={styles.label}>
              Password
              <input
                ref={passwordRef}
                type="password"
                autoComplete="current-password"
                placeholder="••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={styles.input}
                aria-invalid={!!error && !password}
              />
            </label>
            <div className={styles.row}>
              <label className={styles.check}>
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                Keep me signed in
              </label>
              <button type="button" className={styles.textLink} onClick={() => setShowReset((v) => !v)} aria-expanded={showReset}>
                Forgot password?
              </button>
            </div>
            {showReset && (
              <p className={styles.note}>Ask a founder to reset your password. Self-service reset arrives with the live system.</p>
            )}
            <p className={styles.error} role="alert" aria-live="polite">
              {error}
            </p>
          </div>

          <button type="submit" className={styles.primary} disabled={entering}>
            {entering ? 'Entering…' : 'Sign in'}
          </button>

          <div className={styles.or} aria-hidden="true">
            <span />
            or
            <span />
          </div>
          <button type="button" className={styles.secondary} onClick={onGoogle} disabled={entering}>
            Continue with Google
          </button>

          <p className={styles.footer}>
            New to the team? <Link href="/request-access">Request access</Link>
          </p>
          <p className={styles.legal}>Your details are private and handled under the Kenya Data Protection Act, 2019.</p>
        </form>
      </section>
    </main>
  )
}
