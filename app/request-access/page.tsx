'use client'

/**
 * AOS team registration ("Request access"). Flow only, no backend yet.
 * Three short sections you scroll through; the page fills with liquid as you go.
 * On success the account is saved in this browser and you are sent to /sign-in,
 * with your email filled in. The platform tour starts on your first entry.
 */

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { PourScroll } from '@/components/auth/pour-scroll'
import { ROLE_OPTIONS, roleLabel, saveAccount, type TeamRole } from '@/components/auth/team-accounts'
import styles from './request-access.module.css'

type Field = 'firstName' | 'lastName' | 'email' | 'phone' | 'invite' | 'password' | 'confirm' | 'agree'
const STEPS = ['Your details', 'Password', 'Confirm'] as const

export default function RequestAccessPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    invite: '',
    role: 'stylist' as TeamRole,
    password: '',
    confirm: '',
    agree: false,
  })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [active, setActive] = useState(0)
  const [done, setDone] = useState(false)
  const sectionRefs = useRef<(HTMLElement | null)[]>([])

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  // Which section is on screen, for the step indicator.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) setActive(Number((en.target as HTMLElement).dataset.step))
        })
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    sectionRefs.current.forEach((s) => s && io.observe(s))
    return () => io.disconnect()
  }, [])

  // How complete the form is; it lifts the liquid too.
  const completion = useMemo(() => {
    const checks = [
      form.firstName.trim(),
      form.lastName.trim(),
      /\S+@\S+\.\S+/.test(form.email),
      form.phone.trim(),
      form.invite.trim(),
      form.password.length >= 8,
      form.confirm && form.confirm === form.password,
      form.agree,
    ]
    return checks.filter(Boolean).length / checks.length
  }, [form])

  const goTo = (i: number) => sectionRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const validate = () => {
    const e: Partial<Record<Field, string>> = {}
    if (!form.firstName.trim()) e.firstName = 'Enter your first name.'
    if (!form.lastName.trim()) e.lastName = 'Enter your last name.'
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email address.'
    if (!form.phone.trim()) e.phone = 'Enter your WhatsApp number.'
    if (!form.invite.trim()) e.invite = 'Enter the code from your invitation email.'
    if (form.password.length < 8) e.password = 'Use at least 8 characters.'
    if (form.confirm !== form.password || !form.confirm) e.confirm = 'The passwords do not match.'
    if (!form.agree) e.agree = 'Please confirm you will keep client details confidential.'
    return e
  }

  const onSubmit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault()
    if (done) return
    const e = validate()
    setErrors(e)
    const first = (Object.keys(e) as Field[])[0]
    if (first) {
      const el = document.getElementById(`ra-${first}`)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      window.setTimeout(() => el?.focus({ preventScroll: true }), 350)
      return
    }
    saveAccount({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email,
      phone: form.phone.trim(),
      role: form.role,
    })
    setDone(true)
    const email = encodeURIComponent(form.email.trim().toLowerCase())
    window.setTimeout(() => router.push(`/sign-in?registered=1&email=${email}`), 1800)
  }

  const err = (f: Field) =>
    errors[f] ? (
      <span className={styles.fieldError} id={`ra-${f}-error`}>
        {errors[f]}
      </span>
    ) : null
  const aria = (f: Field) => ({ 'aria-invalid': !!errors[f] || undefined, 'aria-describedby': errors[f] ? `ra-${f}-error` : undefined })

  return (
    <main className={styles.page}>
      <PourScroll tone="light" fill={done ? 1.1 : completion * 0.35} className={styles.liquidLight} />

      <div className={styles.formSide}>
        <div className={styles.goldBar} aria-hidden="true" />
        <header className={styles.top}>
          <div className={styles.topRow}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/aos-logo-green.png" alt="Academy of Style" className={styles.logo} />
            <Link href="/sign-in" className={styles.signInLink}>
              Already on the team? Sign in
            </Link>
          </div>
          <ol className={styles.steps} aria-label="Steps">
            {STEPS.map((s, i) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  className={styles.step}
                  data-state={i < active ? 'done' : i === active ? 'current' : 'next'}
                  aria-current={i === active ? 'step' : undefined}
                >
                  <span className={styles.stepBar} aria-hidden="true" />
                  {i + 1} · {s}
                </button>
              </li>
            ))}
          </ol>
        </header>

        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <section ref={(el) => { sectionRefs.current[0] = el }} data-step={0} className={styles.section} aria-labelledby="ra-title">
            <div className={styles.intro}>
              <h1 id="ra-title" className={styles.title}>
                Join the <em>AOS team</em>
              </h1>
              <p className={styles.lede}>
                This workspace is for the Academy of Style team only, by invitation. Clients never sign in: they receive
                their lookbooks by email, PDF or WhatsApp.
              </p>
              <p className={styles.hint}>Scroll to continue. The page fills as you go.</p>
            </div>
            <div className={styles.grid}>
              <label className={styles.label}>
                First name
                <input id="ra-firstName" className={styles.input} autoComplete="given-name" placeholder="Akinyi" value={form.firstName} onChange={(e) => set('firstName', e.target.value)} {...aria('firstName')} />
                {err('firstName')}
              </label>
              <label className={styles.label}>
                Last name
                <input id="ra-lastName" className={styles.input} autoComplete="family-name" placeholder="Odhiambo" value={form.lastName} onChange={(e) => set('lastName', e.target.value)} {...aria('lastName')} />
                {err('lastName')}
              </label>
              <label className={styles.label}>
                Work email
                <input id="ra-email" type="email" className={styles.input} autoComplete="email" placeholder="name@academyofstyle.co.ke" value={form.email} onChange={(e) => set('email', e.target.value)} {...aria('email')} />
                {err('email')}
              </label>
              <label className={styles.label}>
                Phone (WhatsApp)
                <input id="ra-phone" type="tel" className={styles.input} autoComplete="tel" placeholder="+254 7__ ___ ___" value={form.phone} onChange={(e) => set('phone', e.target.value)} {...aria('phone')} />
                {err('phone')}
              </label>
              <label className={styles.label}>
                Invitation code
                <input id="ra-invite" className={styles.input} placeholder="From the invitation email" value={form.invite} onChange={(e) => set('invite', e.target.value)} {...aria('invite')} />
                {err('invite')}
              </label>
              <label className={styles.label}>
                Your role
                <select className={styles.input} value={form.role} onChange={(e) => set('role', e.target.value as TeamRole)}>
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button type="button" className={styles.next} onClick={() => goTo(1)}>
              Next: choose a password
            </button>
          </section>

          <section ref={(el) => { sectionRefs.current[1] = el }} data-step={1} className={styles.section} aria-labelledby="ra-step2">
            <div className={styles.intro}>
              <p className={styles.eyebrow}>
                <span aria-hidden="true" className={styles.rule} />
                Step 2
              </p>
              <h2 id="ra-step2" className={styles.subtitle}>
                Choose a password
              </h2>
              <p className={styles.lede}>At least 8 characters. You will use it with your work email to enter the workspace.</p>
            </div>
            <div className={styles.stack}>
              <label className={styles.label}>
                Password
                <input id="ra-password" type="password" className={styles.input} autoComplete="new-password" value={form.password} onChange={(e) => set('password', e.target.value)} {...aria('password')} />
                {err('password')}
              </label>
              <label className={styles.label}>
                Confirm password
                <input id="ra-confirm" type="password" className={styles.input} autoComplete="new-password" value={form.confirm} onChange={(e) => set('confirm', e.target.value)} {...aria('confirm')} />
                {err('confirm')}
              </label>
              <p className={styles.meter} data-ok={form.password.length >= 8 || undefined}>
                {form.password.length >= 8 ? 'Length looks good.' : `${Math.max(0, 8 - form.password.length)} more characters needed.`}
              </p>
            </div>
            <button type="button" className={styles.next} onClick={() => goTo(2)}>
              Next: confirm
            </button>
          </section>

          <section ref={(el) => { sectionRefs.current[2] = el }} data-step={2} className={`${styles.section} ${styles.last}`} aria-labelledby="ra-step3">
            <div className={styles.intro}>
              <p className={styles.eyebrow}>
                <span aria-hidden="true" className={styles.rule} />
                Step 3
              </p>
              <h2 id="ra-step3" className={styles.subtitle}>
                Confirm and join
              </h2>
            </div>
            <dl className={styles.summary}>
              <div><dt>Name</dt><dd>{[form.firstName, form.lastName].filter(Boolean).join(' ') || 'Not entered yet'}</dd></div>
              <div><dt>Email</dt><dd>{form.email || 'Not entered yet'}</dd></div>
              <div><dt>WhatsApp</dt><dd>{form.phone || 'Not entered yet'}</dd></div>
              <div><dt>Role</dt><dd>{roleLabel(form.role)}</dd></div>
            </dl>
            <label className={styles.agree}>
              <input id="ra-agree" type="checkbox" checked={form.agree} onChange={(e) => set('agree', e.target.checked)} {...aria('agree')} />
              <span>
                I will keep client details confidential and handle them as set out in the AOS data policy and the Kenya Data
                Protection Act, 2019.
              </span>
            </label>
            {err('agree')}
            <button type="submit" className={styles.primary} disabled={done}>
              {done ? 'Creating your account…' : 'Create my account'}
            </button>
            <p className={styles.success} role="status" aria-live="polite">
              {done ? `Welcome to the team, ${form.firstName.trim()}. Taking you to sign in…` : ''}
            </p>
          </section>
        </form>
      </div>

      <aside aria-label="Your style speaks before you do" className={styles.photo}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/auth/your-style-speaks.jpg" alt="Two clients dressed by Academy of Style against a deep green backdrop" className={styles.photoImage} />
        <div className={styles.photoFade} aria-hidden="true" />
        <PourScroll tone="deep" fill={done ? 1.1 : completion * 0.35} className={styles.liquidDeep} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/aos-logo-white.png" alt="" aria-hidden="true" className={styles.photoLogo} />
        <div className={styles.photoText}>
          <span aria-hidden="true" className={styles.photoRule} />
          <p className={styles.photoHeadline}>
            Your style speaks
            <br />
            before you do
          </p>
          <p className={styles.photoLine}>Personal Style. Education. Transformation.</p>
        </div>
      </aside>
    </main>
  )
}
