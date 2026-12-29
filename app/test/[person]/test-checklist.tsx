'use client'

import { useEffect, useState } from 'react'
import { setTesterRole } from '@/components/auth/role-session'
import type { TestPlan } from '@/lib/test-plans'
import { useSavedState } from '@/lib/use-saved-state'
import styles from '../test.module.css'

type Result = { status?: 'works' | 'problem'; note?: string }

export function TestChecklist({ plan }: { plan: TestPlan }) {
  const [results, setResults] = useSavedState<Record<string, Result>>(`aos-test-results:${plan.slug}`, {})
  const [message, setMessage] = useState('')
  useEffect(() => { setTesterRole(plan.role) }, [plan.role])

  const done = plan.tasks.filter((task) => results[task.id]?.status).length
  const update = (id: string, patch: Result) => { setResults((current) => ({ ...current, [id]: { ...current[id], ...patch } })); setMessage('') }

  const report = [
    `AOS test results: ${plan.label}`,
    `${done} of ${plan.tasks.length} tasks tested`,
    ...plan.tasks.map((task, index) => {
      const { status, note } = results[task.id] ?? {}
      return `${index + 1}. ${task.title}: ${status === 'works' ? 'Works' : status === 'problem' ? 'PROBLEM' : 'Not tested'}${note?.trim() ? `\n   Note: ${note.trim()}` : ''}`
    }),
  ].join('\n')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(report)
      setMessage('Copied. Paste it into a message to whoever sent you this link.')
    } catch {
      setMessage('Copying is blocked in this browser. Use the WhatsApp button instead.')
    }
  }

  return <main className={styles.page}>
    <header className={styles.header}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/aos-logo-white.png" alt="Academy of Style" className={styles.logo} />
      <h1>{plan.label}: your test tasks</h1>
      <p>{plan.job}</p>
    </header>

    <div className={styles.body}>
      <section className={styles.notice}>
        <p>Open each task, try it, then come back with the “My test tasks” button (or your browser’s Back button) and say how it went.</p>
        <ul>
          <li>This is a preview. All clients are made up, and nothing is sent to anyone.</li>
          <li>Please don’t enter real client details or a password you use elsewhere.</li>
          <li>The workspace will call you {plan.sampleName}, the sample person for this role.</li>
          <li>Your work is saved only in this browser, so use the same device throughout.</li>
        </ul>
      </section>

      <p className={styles.progress} role="status">{done} of {plan.tasks.length} tasks tested</p>
      <progress className={styles.bar} max={plan.tasks.length} value={done} aria-label="Tasks tested" />

      <ol className={styles.tasks}>
        {plan.tasks.map((task) => {
          const result = results[task.id] ?? {}
          return <li key={task.id} className={styles.task} data-status={result.status}>
            <h2>{task.title}</h2>
            <ol className={styles.steps}>{task.steps.map((step) => <li key={step}>{step}</li>)}</ol>
            <p className={styles.expect}><strong>You should see:</strong> {task.expect}</p>
            {/* A full page load, so the workspace always starts from this task's link. */}
            <a className={styles.open} href={task.href}>{task.open}</a>
            <div className={styles.answers} role="group" aria-label={`Result for ${task.title}`}>
              <button type="button" aria-pressed={result.status === 'works'} onClick={() => update(task.id, { status: result.status === 'works' ? undefined : 'works' })}>It works</button>
              <button type="button" aria-pressed={result.status === 'problem'} onClick={() => update(task.id, { status: result.status === 'problem' ? undefined : 'problem' })}>There’s a problem</button>
            </div>
            <label className={styles.note}>{result.status === 'problem' ? 'What went wrong?' : 'Note (optional)'}
              <textarea rows={2} value={result.note ?? ''} onChange={(event) => update(task.id, { note: event.target.value })} />
            </label>
          </li>
        })}
      </ol>

      <section className={styles.send}>
        <h2>Send your results</h2>
        <p>Results don’t send themselves. Copy them, or open WhatsApp and choose who gets them.</p>
        <div className={styles.answers}>
          <button type="button" className={styles.primary} onClick={copy}>Copy my results</button>
          <a className={styles.secondary} href={`https://wa.me/?text=${encodeURIComponent(report)}`} target="_blank" rel="noreferrer">Open WhatsApp</a>
        </div>
        <p role="status" className={styles.message}>{message}</p>
      </section>
    </div>
  </main>
}
