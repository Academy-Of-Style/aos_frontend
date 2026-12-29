'use client'

import { useEffect, useMemo, useState } from 'react'
import { Check, Link2, Search, X } from 'lucide-react'
import { clients } from '@/lib/sample-data'
import './project-workspace.css'

type Answer = { key: string; label: string; value: string }
type ResponseRecord = { id: string; clientId?: string; name: string; email: string; phone: string; form: string; receivedAt: string; consent: boolean; status: 'Sent' | 'Received' | 'Applied' | 'Needs review'; answers: Answer[]; accepted: string[] }
export const seedResponses: ResponseRecord[] = [
  { id: 'tendai-intake', clientId: 'tendai', name: 'Tendai Kariuki', email: 'tendai.kariuki@example.com', phone: '+254 712 555 014', form: 'Intake questionnaire', receivedAt: 'Today, 9:42 AM', consent: true, status: 'Needs review', answers: [{ key: 'occupation', label: 'Occupation', value: 'Senior Legal Counsel' }, { key: 'location', label: 'Location', value: 'Upper Hill, Nairobi' }, { key: 'personalStyle', label: 'Personal style', value: 'Modern classic with polished tailoring' }], accepted: [] },
  { id: 'tendai-diagnostic-sent', clientId: 'tendai', name: 'Tendai Kariuki', email: 'tendai.kariuki@example.com', phone: '+254 712 555 014', form: 'Style Assessment Diagnostic', receivedAt: 'Sent 12 Dec 2026', consent: false, status: 'Sent', answers: [], accepted: [] },
  { id: 'unmatched-new', name: 'Nia Wanjiku', email: 'nia.wanjiku@newmail.example', phone: '+254 733 201 882', form: 'Style Assessment Diagnostic', receivedAt: 'Yesterday, 4:18 PM', consent: false, status: 'Received', answers: [{ key: 'personalStyle', label: 'Style direction', value: 'Relaxed, expressive, and colour-led' }], accepted: [] },
]
const storeKey = 'aos:form-responses'
const knownContacts: Record<string, { email: string; phone: string }> = { tendai: { email: 'tendai.kariuki@example.com', phone: '+254 712 555 014' } }

export function FormResponses() {
  const [responses, setResponses] = useState<ResponseRecord[]>(seedResponses)
  const [loaded, setLoaded] = useState(false)
  const [tab, setTab] = useState<'All' | 'Unmatched'>('All')
  const [linking, setLinking] = useState<string | null>(null)
  const [clientChoice, setClientChoice] = useState('')
  const [query, setQuery] = useState('')
  useEffect(() => { try { const saved = localStorage.getItem(storeKey); if (saved) setResponses(JSON.parse(saved) as ResponseRecord[]) } catch {} setLoaded(true) }, [])
  useEffect(() => { if (loaded) localStorage.setItem(storeKey, JSON.stringify(responses)) }, [responses, loaded])
  const visible = useMemo(() => responses.filter((response) => (tab === 'All' || !response.clientId) && `${response.name} ${response.email} ${response.form}`.toLowerCase().includes(query.toLowerCase())), [responses, tab, query])
  const linkResponse = (id: string) => {
    if (!clientChoice) return
    const target = responses.find((response) => response.id === id)
    let status: ResponseRecord['status'] = target?.status ?? 'Received'
    if (target?.consent && target.answers.length) {
      try {
        const stored = JSON.parse(localStorage.getItem('aos-client-profiles') ?? '{}') as Record<string, Record<string, string>>
        const profile = stored[clientChoice] ?? {}
        const unresolved: string[] = []
        for (const answer of target.answers) {
          if (profile[answer.key]) unresolved.push(answer.key)
          else profile[answer.key] = answer.value
        }
        stored[clientChoice] = profile
        localStorage.setItem('aos-client-profiles', JSON.stringify(stored))
        status = unresolved.length ? 'Needs review' : 'Applied'
      } catch { status = 'Received' }
    }
    setResponses((current) => current.map((response) => response.id === id ? { ...response, clientId: clientChoice, status } : response))
    setLinking(null)
  }
  const clientFor = (response: ResponseRecord) => clients.find((client) => client.id === response.clientId)
  return <><div className="page-intro"><div><p className="eyebrow">Tools</p><h1>Form responses</h1><p className="intro-copy">Review submitted forms and connect unmatched responses to client records.</p></div></div>
    <div className="metric-grid"><div className="metric-card"><span>All responses</span><strong>{responses.length}</strong><small>Stored submissions</small></div><div className="metric-card"><span>Needs review</span><strong>{responses.filter((item) => item.status === 'Needs review').length}</strong><small>Profile changes await approval</small></div><div className="metric-card metric-highlight"><span>Unmatched</span><strong>{responses.filter((item) => !item.clientId).length}</strong><small>Link to a client record</small></div></div>
    <section className="panel aos-responses-panel"><div className="section-heading"><div><p className="eyebrow">Intake</p><h2>Submitted forms</h2></div></div><div className="toolbar"><div className="aos-response-tabs" role="tablist" aria-label="Response filter">{(['All', 'Unmatched'] as const).map((item) => <button type="button" role="tab" aria-selected={tab === item} className={tab === item ? 'active' : ''} key={item} onClick={() => setTab(item)}>{item}<span>{item === 'All' ? responses.length : responses.filter((response) => !response.clientId).length}</span></button>)}</div><label className="client-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search responses" aria-label="Search responses" /></label></div>
      <div className="aos-response-list">{visible.map((response) => { const matched = clientFor(response); const suggested = clients.find((client) => client.name.toLowerCase() === response.name.toLowerCase() || (Boolean(response.email) && knownContacts[client.id]?.email.toLowerCase() === response.email.toLowerCase()) || (Boolean(response.phone) && knownContacts[client.id]?.phone === response.phone)); return <article className="aos-response-item" key={response.id}><div className="aos-response-main"><div><b>{response.name}</b><small>{response.email} · {response.phone}</small></div><span className={`aos-form-status status-${response.status.toLowerCase().replaceAll(' ', '-')}`}>{response.status}</span></div><div className="aos-response-meta"><span>{response.form}</span><span>{response.status === 'Sent' ? `Sent ${response.receivedAt.replace(/^Sent /, '')}` : `Received ${response.receivedAt}`}</span><span>{matched ? `Linked to ${matched.name}` : 'No client linked'}</span></div>{!response.consent && response.status !== 'Sent' && <p className="aos-consent-warning" role="alert">Consent not provided. This response is stored for review but no profile answers are applied.</p>}{matched && response.consent && response.status === 'Needs review' && <p className="aos-review-hint">{response.answers.length} profile answers waiting for review.</p>}{!response.clientId && <div className="aos-response-actions"><button type="button" className="secondary-button" onClick={() => { setLinking(response.id); setClientChoice(suggested?.id ?? '') }}><Link2 size={14} /> Link to client</button>{suggested && <small>Suggested match: {suggested.name}</small>}</div>}{linking === response.id && <div className="aos-link-row"><label>Client<select value={clientChoice} onChange={(event) => setClientChoice(event.target.value)}><option value="">Choose client</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select></label><button type="button" className="primary-button" onClick={() => linkResponse(response.id)}>Link response</button><button type="button" className="icon-button" aria-label="Cancel linking" onClick={() => setLinking(null)}><X size={16} /></button></div>}{response.status === 'Applied' && <small className="aos-applied-note"><Check size={13} /> Approved answers applied to the client profile</small>}</article> })}{visible.length === 0 && <p className="aos-empty">No responses match this view.</p>}</div>
    </section></>
}
