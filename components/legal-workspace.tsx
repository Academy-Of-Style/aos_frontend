'use client'

import { useState } from 'react'
import { Check, Download, FileText } from 'lucide-react'
import { activities } from '@/lib/sample-data'
import { useSavedState } from '@/lib/use-saved-state'

type Review = { by: string; at: string }

/** Agreements and consent records only. Client names stay hidden from Legal. */
export function LegalDocuments({ rows, reviewer, onToast }: { rows: string[][]; reviewer: string; onToast: (message: string) => void }) {
  const [reviews, setReviews] = useSavedState<Record<string, Review>>('aos:legal-reviews', {})
  const records = rows.filter(([, title, type]) => /agreement|consent/i.test(`${title} ${type}`))
  const reviewed = records.filter(([, title, type]) => reviews[`${type}-${title}`]).length

  const toggle = (id: string, title: string) => {
    const undo = Boolean(reviews[id])
    setReviews((current) => {
      const next = { ...current }
      if (undo) delete next[id]
      else next[id] = { by: reviewer, at: new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeZone: 'Africa/Nairobi' }).format(new Date()) }
      return next
    })
    onToast(undo ? `${title}: review removed` : `${title} marked as reviewed`)
  }

  return <>
    <div className="page-intro"><div><p className="eyebrow">Legal workspace</p><h1>Documents</h1><p className="intro-copy">Agreements and consent records, with no client profile access.</p></div></div>
    <div className="metric-grid">
      <div className="metric-card"><span>Records</span><strong>{records.length}</strong><small>Agreements and consent</small></div>
      <div className="metric-card metric-highlight"><span>To review</span><strong>{records.length - reviewed}</strong><small>{reviewed} reviewed</small></div>
    </div>
    <div className="panel">
      <div className="section-heading"><div><p className="eyebrow">Document library</p><h2>Agreements &amp; consent</h2></div></div>
      <div className="data-table">
        <div className="table-row table-head">{['Document', 'Type', 'Modified', 'Owner', 'Review'].map((header) => <span key={header}>{header}</span>)}</div>
        {records.map(([, title, type, modified, owner], index) => {
          const id = `${type}-${title}`
          const review = reviews[id]
          return <div className="table-row" key={`${id}-${index}`}>
            <span className="table-person"><span className="file-icon"><FileText size={15} /></span><b>{title}</b></span>
            <span>{type}</span>
            <span>{modified}</span>
            <span>{owner}</span>
            <span><button type="button" className="secondary-button" aria-pressed={Boolean(review)} onClick={() => toggle(id, title)}>{review ? <><Check size={13} /> Reviewed</> : 'Mark reviewed'}</button>{review && <small>{review.by} · {review.at}</small>}</span>
          </div>
        })}
      </div>
    </div>
  </>
}

export function LegalActivityLog({ onExport }: { onExport: (rows: string[][]) => void }) {
  const [member, setMember] = useState('Everyone')
  const members = ['Everyone', ...Array.from(new Set(activities.map((activity) => activity.owner)))]
  const visible = activities.filter((activity) => member === 'Everyone' || activity.owner === member)
  return <>
    <div className="page-intro"><div><p className="eyebrow">Legal workspace</p><h1>Activity log</h1><p className="intro-copy">A record of workspace events and responsible team members.</p></div><button type="button" className="primary-button" onClick={() => onExport([['Activity', 'Date', 'Team member', 'Outcome'], ...visible.map((activity) => [activity.title, activity.date, activity.owner, activity.outcome])])}><Download size={15} /> Export log</button></div>
    <div className="panel">
      <div className="section-heading"><div><p className="eyebrow">Recent events</p><h2>Audit activity</h2></div></div>
      <div className="toolbar"><label className="filter-button">Team member <select value={member} onChange={(event) => setMember(event.target.value)}>{members.map((name) => <option key={name}>{name}</option>)}</select></label></div>
      <div className="data-table">
        <div className="table-row table-head">{['Activity', 'Date', 'Team member', 'Outcome'].map((header) => <span key={header}>{header}</span>)}</div>
        {visible.map((activity) => <div className="table-row" key={activity.id}><span><b>{activity.title}</b><small>Workspace event</small></span><span>{activity.date}</span><span>{activity.owner}</span><span>{activity.outcome}</span></div>)}
      </div>
    </div>
  </>
}
