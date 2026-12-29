'use client'

import { useEffect, useState } from 'react'
import { Check, ChevronDown, ChevronRight, LockKeyhole, Plus, X } from 'lucide-react'
import './project-workspace.css'

type PhaseStatus = 'Not started' | 'In progress' | 'Done' | 'Not needed'
type Evidence = 'Payment' | 'Form' | 'Interaction' | 'Document' | 'Wardrobe' | 'Looks' | 'Lookbook' | 'Follow-up' | 'Manual'
type Phase = { name: string; owner: string; doneWhen: string; evidence: Evidence; required?: boolean; status: PhaseStatus; dueDate: string; note?: string; notNeededReason?: string; completedBy?: string; completedAt?: string }
type Project = [string, string, string, string, string, string, string]
type ServicePhase = Omit<Phase, 'status' | 'dueDate'>

const consultationLead = 'Consultation lead'
const deliveryLead = 'Delivery lead'
const operations = 'Operations'
const sharedPhases: ServicePhase[] = [
  { name: 'Booking and payment', owner: operations, doneWhen: 'Payment rule met', evidence: 'Payment' },
  { name: 'Intake questionnaire and Style Assessment Diagnostic', owner: consultationLead, doneWhen: 'Form received and diagnostic recorded', evidence: 'Form' },
  { name: 'Style Consultation', owner: consultationLead, doneWhen: 'Consultation logged with an outcome', evidence: 'Interaction' },
  { name: 'Body proportion and style personality profile', owner: deliveryLead, doneWhen: 'Profile saved, front/side/back photos uploaded', evidence: 'Wardrobe' },
  { name: 'Outfit formulas', owner: deliveryLead, doneWhen: '5 looks saved', evidence: 'Looks' },
  { name: 'Style Report uploaded', owner: deliveryLead, doneWhen: 'Style report is uploaded', evidence: 'Document' },
  { name: 'Shopping checklist uploaded', owner: deliveryLead, doneWhen: 'Shopping checklist is uploaded', evidence: 'Document' },
  { name: 'Documented lookbook published', owner: deliveryLead, doneWhen: 'Lookbook is published', evidence: 'Lookbook' },
  { name: 'Style Delivery Pack sent', owner: deliveryLead, doneWhen: 'Delivery pack sent to client', evidence: 'Document' },
  { name: '7-day aftercare check-in', owner: consultationLead, doneWhen: '7-day aftercare check-in done', evidence: 'Follow-up', required: false },
  { name: '30-day aftercare check-in', owner: consultationLead, doneWhen: '30-day aftercare check-in done', evidence: 'Follow-up', required: false },
]
const servicePhases: Record<string, { private?: boolean; oneStylist?: boolean; phases: ServicePhase[] }> = {
  'Style Discovery Experience': { phases: sharedPhases },
  'Your Presence, Elevated': { phases: [...sharedPhases.slice(0, 3), { name: 'Essential Wardrobe Edit', owner: deliveryLead, doneWhen: 'Every item has a decision and gap list saved', evidence: 'Wardrobe' }, { name: 'Professional presence assessment', owner: deliveryLead, doneWhen: 'Staff tick with a note', evidence: 'Manual' }, { name: 'Shopping list with KES budget', owner: deliveryLead, doneWhen: 'Shopping list and KES budget saved', evidence: 'Document' }, ...sharedPhases.slice(3), { name: 'Accountability call', owner: consultationLead, doneWhen: 'Accountability call logged', evidence: 'Follow-up', required: false }] },
  'The Style Identity Experience': { phases: [...sharedPhases.slice(0, 3), { name: 'Full Wardrobe Audit', owner: deliveryLead, doneWhen: 'Every item has a decision and alignment; Wardrobe Report uploaded', evidence: 'Wardrobe' }, ...sharedPhases.slice(3), { name: 'Shopping habits review', owner: consultationLead, doneWhen: 'Shopping habits review recorded', evidence: 'Interaction' }, { name: 'Style Blueprint approved by the client', owner: consultationLead, doneWhen: 'Client approval recorded', evidence: 'Interaction' }, { name: '30-day style review', owner: consultationLead, doneWhen: '30-day style review completed', evidence: 'Follow-up', required: false }] },
  'The Signature Transformation': { private: true, phases: [{ name: 'Scope and fee confirmed', owner: operations, doneWhen: 'Scope and fee confirmed in writing', evidence: 'Document' }, ...sharedPhases.slice(0, 3), { name: 'Essential Wardrobe Edit', owner: deliveryLead, doneWhen: 'Every item has a decision and gap list saved', evidence: 'Wardrobe' }, ...sharedPhases.slice(3), { name: 'Personal shopping day', owner: deliveryLead, doneWhen: 'Personal shopping day completed', evidence: 'Interaction' }, { name: 'Extended sessions over 4-6 weeks', owner: deliveryLead, doneWhen: 'Sessions over 4-6 weeks logged', evidence: 'Interaction' }, { name: '3 months of seasonal support', owner: consultationLead, doneWhen: 'Three months of seasonal support delivered', evidence: 'Follow-up', required: false }] },
  'Bespoke Styling': { private: true, oneStylist: true, phases: [{ name: 'Scope and fee in writing', owner: deliveryLead, doneWhen: 'Scope and fee agreed in writing', evidence: 'Document' }, { name: 'Booking', owner: operations, doneWhen: 'Booking confirmed', evidence: 'Payment' }, { name: 'Plan', owner: deliveryLead, doneWhen: 'Modules selected and plan saved', evidence: 'Manual' }, ...['Closet pull', 'Sourcing', 'Custom-make', 'Fittings', 'Travel plan', 'Event day'].map((module) => ({ name: module, owner: deliveryLead, doneWhen: `${module} module completed`, evidence: 'Interaction' as Evidence })), { name: 'Documented look', owner: deliveryLead, doneWhen: 'Documented look saved', evidence: 'Lookbook' }, { name: '7-day aftercare', owner: consultationLead, doneWhen: '7-day aftercare completed', evidence: 'Follow-up', required: false }] },
}
const services = Object.keys(servicePhases)
function projectKey(project: Project) { return `${project[0]}::${project[1]}::${project[3]}` }
function createPhases(service: string, project: Project, index: number, persisted: Record<string, Phase[]>): Phase[] {
  const key = projectKey(project)
  if (persisted[key]) return persisted[key]
  const definitions = servicePhases[service]?.phases ?? (/^bespoke/i.test(service) ? servicePhases['Bespoke Styling'].phases : sharedPhases)
  const moduleNames = ['Closet pull', 'Sourcing', 'Custom-make', 'Fittings', 'Travel plan', 'Event day']
  const isOptionalModule = (phase: ServicePhase) => /^bespoke/i.test(service) && moduleNames.includes(phase.name)
  const doneCount = Math.floor((Number.parseInt(project[2], 10) / 100) * definitions.filter((phase) => phase.required !== false && !isOptionalModule(phase)).length)
  let requiredCount = 0
  return definitions.map((definition) => {
    const optionalModule = isOptionalModule(definition)
    const required = definition.required !== false && !optionalModule
    if (required) requiredCount++
    const status: PhaseStatus = optionalModule ? 'Not needed' : !required ? (project[2] === '100%' ? 'Done' : 'Not started') : requiredCount <= doneCount ? 'Done' : 'Not started'
    return { ...definition, status, dueDate: project[3] === 'TBD' ? '' : project[3], ...(status === 'Done' ? { completedBy: project[4], completedAt: '30 Nov 2026' } : {}), ...(optionalModule ? { notNeededReason: 'This module was not selected for this bespoke plan.' } : {}) }
  })
}

export function ServiceCatalogue() {
  const [expanded, setExpanded] = useState<string | null>(null)
  return <><div className="page-intro"><div><p className="eyebrow">Tools</p><h1>Services</h1><p className="intro-copy">The phases, owners, and completion criteria for each styling service.</p></div></div><div className="panel aos-service-list">{services.map((service) => { const definition = servicePhases[service]; const open = expanded === service; return <section className="aos-service-item" key={service}><button className="aos-service-trigger" type="button" aria-expanded={open} onClick={() => setExpanded(open ? null : service)}><span><b>{service}</b><small>{definition.phases.length} phases{definition.private ? ' · Private' : ''}{definition.oneStylist ? ' · One stylist' : ''}</small></span>{open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</button>{open && <div className="aos-service-phases">{definition.phases.map((phase, index) => <div className="aos-service-phase" key={`${phase.name}-${index}`}><b>{phase.name}</b><span>{phase.owner}</span><small>Done when: {phase.doneWhen}</small></div>)}</div>}</section> })}</div></>
}

/** Private engagements are for founders and the project's owner. The backend must enforce this too. */
function isPrivateProject(project: Project) { return project[6] === 'Private' || Boolean(servicePhases[project[1]]?.private) || /^bespoke/i.test(project[1]) }

export function ProjectWorkspace({ projects, actor, canSeeAll, clientNames, onCreate }: { projects: Project[]; actor: string; canSeeAll: boolean; clientNames: string[]; onCreate: (values: Record<string, string>) => void }) {
  const [activeProject, setActiveProject] = useState<number | null>(null)
  const [phaseStore, setPhaseStore] = useState<Record<string, Phase[]>>({})
  const [phaseStoreLoaded, setPhaseStoreLoaded] = useState(false)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('aos:project-phases')
      if (saved) setPhaseStore(JSON.parse(saved) as Record<string, Phase[]>)
    } catch {}
    setPhaseStoreLoaded(true)
  }, [])
  useEffect(() => {
    if (phaseStoreLoaded) window.localStorage.setItem('aos:project-phases', JSON.stringify(phaseStore))
  }, [phaseStore, phaseStoreLoaded])
  const [noteTarget, setNoteTarget] = useState<{ key: string; index: number } | null>(null)
  const [note, setNote] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [client, setClient] = useState(clientNames[0] ?? '')
  const [service, setService] = useState(services[0])
  const [due, setDue] = useState('')
  const [modules, setModules] = useState<string[]>([])
  const rows = projects.map((project, index) => {
    const phases = createPhases(project[1], project, index, phaseStore)
    const required = phases.filter((phase) => phase.required !== false && phase.status !== 'Not needed')
    const complete = required.filter((phase) => phase.status === 'Done').length
    return { project, phases, progress: required.length ? Math.round(complete / required.length * 100) : 0 }
  })
  const selected = activeProject === null ? null : rows[activeProject]
  const savePhases = (key: string, update: (phases: Phase[]) => Phase[]) => setPhaseStore((current) => {
    const index = activeProject ?? 0
    const project = projects[index]
    if (!project) return current
    const old = createPhases(project[1], project, index, current)
    return { ...current, [key]: update(old) }
  })
  const keyFor = (index: number) => projects[index] ? projectKey(projects[index]) : ''
  const completePhase = () => {
    if (!noteTarget || !note.trim()) return
    const key = noteTarget.key
    savePhases(key, (phases) => phases.map((phase, index) => index === noteTarget.index ? { ...phase, status: 'Done', note: note.trim(), completedBy: actor, completedAt: new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date()) } : phase))
    setNote(''); setNoteTarget(null)
  }
  return <><div className="page-intro"><div><p className="eyebrow">Delivery</p><h1>Projects</h1><p className="intro-copy">Track every styling engagement from first edit to final handoff.</p></div><button className="primary-button" type="button" onClick={() => setCreateOpen(true)}><Plus size={15} /> New project</button></div><div className="metric-grid"><div className="metric-card"><span>Active projects</span><strong>{projects.filter((project) => project[6] !== 'Delivered').length}</strong><small><span className="metric-dot dot-moss" />{projects.length} total projects</small></div><div className="metric-card"><span>On track</span><strong>{projects.filter((project) => project[6] === 'On track').length}</strong><small>Calculated from project status</small></div><div className="metric-card"><span>In review</span><strong>{projects.filter((project) => project[6] === 'Review').length}</strong><small>Client decisions pending</small></div><div className="metric-card metric-highlight"><span>Delivered</span><strong>{projects.filter((project) => project[6] === 'Delivered').length}</strong><small>Completed projects</small></div></div><div className="panel"><div className="section-heading"><div><p className="eyebrow">Active portfolio</p><h2>Styling engagements</h2></div></div><div className="data-table"><div className="table-row table-head"><span>Project</span><span>Service</span><span>Progress</span><span>Due</span><span>Owner</span><span>Value</span><span>Status</span></div>{rows.map(({ project, progress }, index) => isPrivateProject(project) && !canSeeAll && project[4] !== actor ? <div className="table-row" key={`private-${index}`}><span className="table-person"><LockKeyhole size={14} /><b>Private engagement</b></span><span>Private engagement</span><span>—</span><span>{project[3]}</span><span>{project[4]}</span><span>—</span><span>Private</span></div> : <button type="button" className="table-row aos-project-row" key={`${project[0]}-${project[1]}-${index}`} onClick={() => setActiveProject(index)}><span><b>{project[0]}</b></span><span>{project[1]}</span><span>{progress}%</span><span>{project[3]}</span><span>{project[4]}</span><span>{project[5]}</span><span>{project[6]}</span></button>)}</div></div>
    {selected && <div className="aos-drawer-backdrop" onClick={() => setActiveProject(null)}><aside className="aos-project-drawer" role="dialog" aria-modal="true" aria-label={`${selected.project[0]} project details`} onClick={(event) => event.stopPropagation()}><div className="aos-drawer-head"><div><p className="eyebrow">{selected.project[1]}</p><h2>{selected.project[0]}</h2><small>{selected.progress}% complete · {selected.project[3]} due</small></div><button className="icon-button" type="button" aria-label="Close project details" onClick={() => setActiveProject(null)}><X size={18} /></button></div><div className="aos-phase-list">{selected.phases.map((phase, index) => <article className={`aos-phase-card ${phase.status === 'Not needed' ? 'is-not-needed' : ''}`} key={`${phase.name}-${index}`}><div className="aos-phase-title"><span className={`aos-phase-status status-${phase.status.toLowerCase().replaceAll(' ', '-')}`}>{phase.status}</span><b>{phase.name}</b></div><p>{phase.doneWhen}</p><div className="aos-phase-meta"><span>Owner: {phase.owner}</span><label>Due date<input type="date" value={phase.dueDate ? new Date(phase.dueDate).toISOString().slice(0, 10) : ''} onChange={(event) => savePhases(keyFor(activeProject!), (items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, dueDate: event.target.value } : item))} /></label><span className="aos-evidence-chip">{phase.evidence}</span></div>{phase.status === 'Not needed' ? <small className="aos-phase-reason">Reason: {phase.notNeededReason}</small> : <div className="aos-phase-actions"><select aria-label={`Status for ${phase.name}`} value={phase.status} onChange={(event) => savePhases(keyFor(activeProject!), (items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, status: event.target.value as PhaseStatus, notNeededReason: event.target.value === 'Not needed' ? item.notNeededReason || 'Not required for this service scope.' : undefined } : item))}><option>Not started</option><option>In progress</option><option>Done</option><option>Not needed</option></select>{phase.status !== 'Done' && <button className="secondary-button" type="button" onClick={() => { setNoteTarget({ key: keyFor(activeProject!), index }); setNote('') }}>Complete</button>}</div>}{phase.status === 'Done' && <small className="aos-completed-by"><Check size={13} /> Completed by {phase.completedBy ?? selected.project[4]} · {phase.completedAt ?? '30 Nov 2026'}{phase.note ? ` · ${phase.note}` : ''}</small>}</article>)}</div></aside></div>}
    {noteTarget && <div className="modal-backdrop" onClick={() => setNoteTarget(null)}><section className="profile-modal aos-note-modal" role="dialog" aria-modal="true" aria-label="Complete project phase" onClick={(event) => event.stopPropagation()}><button type="button" className="modal-close" onClick={() => setNoteTarget(null)} aria-label="Close"><X size={18} /></button><div className="modal-header"><div><p className="eyebrow">Phase completion</p><h2>Add a short note</h2></div></div><form className="quick-form" onSubmit={(event) => { event.preventDefault(); completePhase() }}><label>Completion note<textarea autoFocus required maxLength={300} value={note} onChange={(event) => setNote(event.target.value)} placeholder="What was completed?" /></label><div className="modal-footer"><button className="secondary-button" type="button" onClick={() => setNoteTarget(null)}>Cancel</button><button className="primary-button" type="submit">Complete phase</button></div></form></section></div>}
    {createOpen && <div className="modal-backdrop" onClick={() => setCreateOpen(false)}><section className="profile-modal" role="dialog" aria-modal="true" aria-label="New project" onClick={(event) => event.stopPropagation()}><button type="button" className="modal-close" onClick={() => setCreateOpen(false)} aria-label="Close"><X size={18} /></button><div className="modal-header"><div><p className="eyebrow">Delivery</p><h2>New project</h2></div></div><form className="quick-form" onSubmit={(event) => { event.preventDefault(); const newProject = [client, service, '0%', due || 'TBD', actor, '—', 'Starting'] as Project; const phases = createPhases(service, newProject, 0, {}); const selectedModules = new Set(modules); const seededPhases = service === 'Bespoke Styling' ? phases.map((phase, index) => index >= 3 && index <= 8 && selectedModules.has(phase.name) ? { ...phase, status: 'Not started' as PhaseStatus, notNeededReason: undefined } : phase) : phases; setPhaseStore((current) => ({ ...current, [projectKey(newProject)]: seededPhases })); onCreate({ client, service, due: due || 'TBD', owner: actor, value: '—' }); setModules([]); setCreateOpen(false) }}><label>Client<select value={client} onChange={(event) => setClient(event.target.value)}>{clientNames.map((name) => <option key={name}>{name}</option>)}</select></label><label>Service<select value={service} onChange={(event) => setService(event.target.value)}>{services.map((entry) => <option key={entry}>{entry}</option>)}</select></label>{service === 'Bespoke Styling' && <fieldset className="aos-module-picker"><legend>Choose modules</legend>{['Closet pull', 'Sourcing', 'Custom-make', 'Fittings', 'Travel plan', 'Event day'].map((module) => <label key={module}><input type="checkbox" checked={modules.includes(module)} onChange={(event) => setModules((current) => event.target.checked ? [...current, module] : current.filter((item) => item !== module))} />{module}</label>)}</fieldset>}<label>Due date<input type="date" value={due} onChange={(event) => setDue(event.target.value)} /></label><div className="modal-footer"><button type="button" className="secondary-button" onClick={() => setCreateOpen(false)}>Cancel</button><button type="submit" className="primary-button">Create project</button></div></form></section></div>}
  </>
}
