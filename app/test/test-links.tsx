'use client'

import { useState } from 'react'
import styles from './test.module.css'

type Person = { slug: string; label: string; sampleName: string; job: string; count: number }

export function TestLinks({ people }: { people: Person[] }) {
  const [message, setMessage] = useState('')
  const copy = async (person: Person) => {
    const link = `${window.location.origin}/test/${person.slug}`
    try {
      await navigator.clipboard.writeText(`Hi! Please help us test the new AOS workspace before we build the backend. This is your link for ${person.label}, with ${person.count} short tasks: ${link}\n\nIt's a preview, so please use made-up details only. At the end, copy your results and send them back to me.`)
      setMessage(`Message for ${person.label} copied.`)
    } catch {
      setMessage(`Copy this link: ${link}`)
    }
  }
  return <main className={styles.page}>
    <header className={styles.header}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/aos-logo-white.png" alt="Academy of Style" className={styles.logo} />
      <h1>Test links for the team</h1>
      <p>Send each person the link for their role. It opens their tasks and shows them only their part of the workspace.</p>
    </header>
    <div className={styles.body}>
      <p role="status" className={styles.message}>{message}</p>
      <ul className={styles.tasks}>
        {people.map((person) => <li key={person.slug} className={styles.task}>
          <h2>{person.label}</h2>
          <p>{person.job}</p>
          <p className={styles.expect}>{person.count} tasks · shown as {person.sampleName}</p>
          <div className={styles.answers}>
            <button type="button" className={styles.primary} onClick={() => copy(person)}>Copy message and link</button>
            <a className={styles.secondary} href={`/test/${person.slug}`} target="_blank" rel="noopener">Preview</a>
          </div>
        </li>)}
      </ul>
    </div>
  </main>
}
