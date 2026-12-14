'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'

type HealthScoreParts = {
  connection: number
  momentum: number
  coverage: number
  health: string
  healthScore: number
  healthReasons: { connection: string; momentum: string; coverage: string }
}

const scale = [
  ['Thriving', '90–100'],
  ['Excellent', '80–89'],
  ['Growing', '70–79'],
  ['Steady', '60–69'],
  ['At risk', 'Under 60'],
  ['New', 'No data'],
]

export function HealthScorePanel({ client, children, className }: { client: HealthScoreParts; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false)
  const parts = [
    ['Connection', client.connection, '40%', client.healthReasons.connection],
    ['Momentum', client.momentum, '35%', client.healthReasons.momentum],
    ['Coverage', client.coverage, '25%', client.healthReasons.coverage],
  ] as const

  return <div className="health-score-disclosure">
    <button type="button" className={className ?? 'health-score-trigger'} style={{ '--health-score': `${client.healthScore}%` } as CSSProperties} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
      {children}
      <span className="sr-only">How this is scored</span>
    </button>
    {open && <section className="health-score-panel" aria-label="How this is scored">
      <div className="health-score-panel-heading"><strong>How this is scored</strong><button type="button" onClick={() => setOpen(false)}>Close</button></div>
      <p className="health-score-total">{client.healthScore}/100 · {client.health}</p>
      <div className="health-score-parts">{parts.map(([label, score, weight, reason]) => <div className="health-score-part" key={label}><div><strong>{label}</strong><span>{score}/100 · {weight}</span></div><p>{reason}</p></div>)}</div>
      <div className="health-score-scale"><strong>Label scale</strong>{scale.map(([label, range]) => <div key={label}><span>{label}</span><span>{range}</span></div>)}</div>
    </section>}
  </div>
}
