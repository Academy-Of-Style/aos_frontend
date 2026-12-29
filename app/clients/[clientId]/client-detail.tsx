'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft, ArrowUpRight, CalendarDays, Check, Copy, Download, FileText, Image as ImageIcon, Mail, ClipboardList,
  Camera, MapPin, MessageCircle, Package, Phone, Plus, Trash2, WalletCards, X,
} from 'lucide-react'
import { clients as sampleClients, getClientLifetimeValue, sampleInteractionsByClient, sampleMilestones, servicePurchases, wardrobeByClient, wardrobeProfilesByClient, type StyleMilestone } from '@/lib/sample-data'
import { HealthScorePanel } from '@/components/health-score-panel'
import { resolveRole, testerRole } from '@/components/auth/role-session'
import { seedResponses } from '@/components/form-responses'
import { readAddedClients } from '@/lib/added-clients'
import { testPlanForRole } from '@/lib/test-plans'

// NOTE ON DATA: this prototype has no backend/database. Everything below is kept in the
// browser's localStorage so a profile survives a refresh, but it is still per-browser only -
// it will not sync across teammates or devices. A production build needs a real database
// (client table, documents table with file storage, activity log) behind an API.

type ClientId = string
type ClientBase = typeof sampleClients[number]
const clients = Object.fromEntries(sampleClients.map((client) => [client.id, client])) as Record<string, ClientBase>

type Interaction = { id: string; date: string; type: string; title: string; summary: string; owner: string; outcome: string }
type Communication = { id: string; channel: string; direction: 'Incoming' | 'Outgoing'; date: string; summary: string; nextStep: string; followUpDate?: string; owner: string }
type Doc = { id: string; name: string; category: string; date: string; owner: string; isImage: boolean; src?: string; consent?: boolean; content?: string }
type Recap = { id: string; period: string; milestoneIds: string[]; photoIds: string[]; text: string; status: 'Draft' | 'Approved' }
type PhysicalImage = { id: string; name: string; category: string; date: string; src: string }
type Profile = {
  age: string; birthday: string; occupation: string; industry: string; company: string; position: string
  location: string; familyStatus: string; lifestyle: string
  personalStyle: string; aspirations: string; challenges: string; confidence: string; goals: string; vision: string; aesthetic: string
}

const emptyProfile: Profile = { age: '', birthday: '', occupation: '', industry: '', company: '', position: '', location: '', familyStatus: '', lifestyle: '', personalStyle: '', aspirations: '', challenges: '', confidence: '', goals: '', vision: '', aesthetic: '' }

const docCategories = ['Client Service Agreement', 'Invoice', 'Receipt', 'Wardrobe Report', 'Colour Report', 'Style Report', 'Shopping List', 'Mood Board', 'Measurements', 'Image', 'Video', 'Other']
const physicalCategories = ['Front view', 'Side view', 'Back view', 'Fit reference', 'Alteration note']
const tabs = ['Overview', 'Client profile', 'Physical profile', 'Wardrobe', 'Timeline', 'Projects', 'Documents', 'Communications', 'Payments'] as const
type Tab = typeof tabs[number]

function today() { return new Intl.DateTimeFormat('en-KE', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'Africa/Nairobi' }).format(new Date()) }

function compressPhoto(file: File, maxWidth = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Unable to read image'))
    reader.onload = () => {
      const image = new Image()
      image.onload = () => {
        const scale = Math.min(1, maxWidth / image.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.width * scale))
        canvas.height = Math.max(1, Math.round(image.height * scale))
        const context = canvas.getContext('2d')
        if (!context) return reject(new Error('Unable to process image'))
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      image.onerror = () => reject(new Error('Unable to process image'))
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}
function useLocalRecord<T>(key: string, clientId: string, fallback: T[]) {
  const [store, setStore] = useState<Record<string, T[]>>({})
  const [loaded, setLoaded] = useState(false)
  useEffect(() => { try { const saved = window.localStorage.getItem(key); if (saved) setStore(JSON.parse(saved)) } catch {} finally { setLoaded(true) } }, [key])
  useEffect(() => { if (!loaded) return; try { window.localStorage.setItem(key, JSON.stringify(store)) } catch { window.dispatchEvent(new CustomEvent('aos-storage-error')) } }, [key, store, loaded])
  const items = store[clientId] ?? fallback
  const setItems = (updater: (items: T[]) => T[]) => setStore((current) => ({ ...current, [clientId]: updater(current[clientId] ?? fallback) }))
  return [items, setItems] as const
}

export default function ClientDetailPage({ clientId, roleCode: requestedRole, showAll = false, prepareRecap = false }: { clientId: string; roleCode?: string; showAll?: boolean; prepareRecap?: boolean }) {
  const id = clientId as ClientId
  // Rendered inside SignInGate, so this only ever runs in the browser.
  const [roleCode] = useState(() => resolveRole(requestedRole))
  const [testPath] = useState(() => { const role = testerRole(); return role ? `/test/${testPlanForRole(role).slug}` : null })
  const [browserClients] = useState<ClientBase[]>(readAddedClients)
  const client = browserClients.find((item) => item.id === id) ?? clients[id]

  const [activeTab, setActiveTab] = useState<Tab>('Overview')
  const [sendFormOpen, setSendFormOpen] = useState(false)
  const [selectedForm, setSelectedForm] = useState('Intake questionnaire')
  const [formNotice, setFormNotice] = useState('')
  const [reviewOpen, setReviewOpen] = useState(false)
  const [reviewDecisions, setReviewDecisions] = useState<Record<string, 'Accepted' | 'Kept'>>({})
  const [storageMessage, setStorageMessage] = useState('')
  useEffect(() => {
    const handleStorageError = () => setStorageMessage('Browser storage is full. Remove an older photo or document before saving more.')
    window.addEventListener('aos-storage-error', handleStorageError)
    return () => window.removeEventListener('aos-storage-error', handleStorageError)
  }, [])

  // shared with the main workspace via the same localStorage keys, so this page shows real, live data
  const [interactions, setInteractions] = useLocalRecord<Interaction>('aos-client-interactions', id, ((sampleInteractionsByClient as Record<string, Interaction[]>)[id] ?? []))
  const [communications, setCommunications] = useLocalRecord<Communication>('aos-client-communications', id, [])
  const [milestones, setMilestones] = useLocalRecord<StyleMilestone>('aos-client-milestones', id, sampleMilestones.filter((item) => item.clientId === id))
  const [recaps, setRecaps] = useLocalRecord<Recap>('aos-client-recaps', id, [])
  const [communicationForm, setCommunicationForm] = useState({ channel: 'WhatsApp', direction: 'Incoming' as 'Incoming' | 'Outgoing', date: new Date().toISOString().slice(0, 10), summary: '', nextStep: '', followUpDate: '' })
  const [communicationFilter, setCommunicationFilter] = useState('All')
  const [timelineFilter, setTimelineFilter] = useState('All')
  const [milestoneForm, setMilestoneForm] = useState({ title: '', before: '', after: '', date: new Date().toISOString().slice(0, 10) })
  const [recapPeriod, setRecapPeriod] = useState('Last 30 days')
  const [recapText, setRecapText] = useState('')
  const [selectedMilestones, setSelectedMilestones] = useState<string[]>([])
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([])
  const [toastMessage, setToastMessage] = useState('')
  const [wardrobe, setWardrobe] = useLocalRecord<{ id: string; name: string; brand: string; category: string; condition: string; decision: string; alignment?: string; source?: string; notes: string; photos?: { id: string; name: string; src: string }[] }>('aos-wardrobe-audit-by-client', id, ((wardrobeByClient as Record<string, { id: string; name: string; brand: string; category: string; condition: string; decision: string; alignment?: string; source?: string; notes: string; photos?: { id: string; name: string; src: string }[] }[]>)[id] ?? []))
  const wardrobeProfile = wardrobeProfilesByClient[id as keyof typeof wardrobeProfilesByClient] ?? { alignment: 70, readiness: 70, gapClosure: 70, purchaseDiscipline: 70, direction: 'Baseline' }
  const wardrobeHealth = Math.round((wardrobeProfile.alignment + wardrobeProfile.readiness + wardrobeProfile.gapClosure + wardrobeProfile.purchaseDiscipline) / 4)
  const wardrobeHealthLabel = wardrobeHealth >= 85 ? 'Working wardrobe' : wardrobeHealth >= 70 ? 'On course' : wardrobeHealth >= 50 ? 'Needs attention' : 'Off course'
  const activeWardrobeCount = wardrobe.filter((item) => !['Resell', 'Donate', 'Archive'].includes(item.decision)).length

  // profile-page-only data
  const [profileStore, setProfileStore] = useState<Record<string, Profile>>({})
  const [profilesLoaded, setProfilesLoaded] = useState(false)
  useEffect(() => { try { const saved = window.localStorage.getItem('aos-client-profiles'); if (saved) setProfileStore(JSON.parse(saved)) } catch {} setProfilesLoaded(true) }, [])
  useEffect(() => { if (profilesLoaded) window.localStorage.setItem('aos-client-profiles', JSON.stringify(profileStore)) }, [profileStore, profilesLoaded])
  const startingProfile: Profile = (id === 'kato' ? { ...emptyProfile, birthday: 'December 22' } : id === 'tendai' ? { ...emptyProfile, occupation: 'Legal Counsel', location: 'Upper Hill', personalStyle: 'Modern classic' } : emptyProfile)
  const profile = { ...startingProfile, ...profileStore[id] }
  const setProfile = (patch: Partial<Profile>) => setProfileStore((current) => ({ ...current, [id]: { ...(current[id] ?? startingProfile), ...patch } }))
  const sendIntakeForm = () => {
    try {
      const key = 'aos:form-responses'
      const existing = JSON.parse(window.localStorage.getItem(key) ?? JSON.stringify(seedResponses)) as Array<Record<string, unknown>>
      const date = new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Nairobi' }).format(new Date())
      const entry = { id: crypto.randomUUID(), clientId: id, name: client.name, email: id === 'tendai' ? 'tendai.kariuki@example.com' : '', phone: '', form: selectedForm, receivedAt: date, consent: false, status: 'Sent', answers: [], accepted: [] }
      window.localStorage.setItem(key, JSON.stringify([entry, ...existing.filter((response) => !(response.clientId === id && response.form === selectedForm && response.status === 'Sent'))]))
      setFormNotice(`${selectedForm} marked as sent.`)
      setSendFormOpen(false)
    } catch { setStorageMessage('Form status could not be saved in browser storage.') }
  }
  const resolveAnswer = (key: string, decision: 'Accepted' | 'Kept', value: string) => {
    setReviewDecisions((current) => ({ ...current, [key]: decision }))
    if (decision === 'Accepted') setProfile({ [key as keyof Profile]: value })
    try {
      const storageKey = 'aos:form-responses'
      const records = JSON.parse(window.localStorage.getItem(storageKey) ?? JSON.stringify(seedResponses)) as Array<{ id: string; clientId?: string; answers?: { key: string }[]; accepted?: string[]; status: string }>
      const response = records.find((record) => record.clientId === id && record.status === 'Needs review')
      if (response) {
        response.accepted = [...new Set([...(response.accepted ?? []), key])]
        if ((response.answers ?? []).every((answer) => response.accepted?.includes(answer.key))) response.status = 'Applied'
        window.localStorage.setItem(storageKey, JSON.stringify(records))
      }
    } catch {}
  }

  const [docs, setDocs] = useLocalRecord<Doc>('aos-client-documents', id, [])
  const [docCategory, setDocCategory] = useState(docCategories[0])
  const uploadDocs = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    files.forEach(async (file) => {
      try {
        const isImage = file.type.startsWith('image/')
        if (isImage) {
          const src = await compressPhoto(file)
          setDocs((current) => [{ id: crypto.randomUUID(), name: file.name, category: docCategory, date: today(), owner: client.stylist, isImage: true, consent: false, src }, ...current])
        } else {
          setDocs((current) => [{ id: crypto.randomUUID(), name: file.name, category: docCategory, date: today(), owner: client.stylist, isImage: false }, ...current])
        }
      } catch {
        setStorageMessage('Photo could not be processed.')
      }
    })
    event.target.value = ''
  }

  const [physicalImages, setPhysicalImages] = useLocalRecord<PhysicalImage>('aos-client-physical-images', id, [])
  const [physicalCategory, setPhysicalCategory] = useState(physicalCategories[0])
  const uploadPhysicalImages = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    files.forEach(async (file) => {
      try {
        const src = await compressPhoto(file)
        setPhysicalImages((current) => [{ id: crypto.randomUUID(), name: file.name, category: physicalCategory, date: today(), src }, ...current])
      } catch {
        setStorageMessage('Photo could not be processed.')
      }
    })
    event.target.value = ''
  }

  const [form, setForm] = useState({ type: 'Consultation', title: '', summary: '', outcome: 'Next step agreed' })
  const [wardrobeName, setWardrobeName] = useState('')
  const addInteraction = (event: React.FormEvent) => {
    event.preventDefault()
    if (!form.title.trim() || !form.summary.trim()) return
    setInteractions((current) => [{ id: crypto.randomUUID(), date: today(), owner: client.stylist, ...form }, ...current])
    setForm({ type: 'Consultation', title: '', summary: '', outcome: 'Next step agreed' })
  }

  const addCommunication = (event: React.FormEvent) => {
    event.preventDefault()
    if (!communicationForm.summary.trim()) return
    const logged: Communication = { ...communicationForm, date: communicationForm.date || new Date().toISOString().slice(0, 10), owner: client.stylist, id: crypto.randomUUID() }
    setCommunications((current) => [logged, ...current])
    try {
      const latest = JSON.parse(window.localStorage.getItem('aos-client-last-contact') ?? '{}') as Record<string, string>
      latest[id] = new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeZone: 'Africa/Nairobi' }).format(new Date(`${logged.date}T12:00:00`))
      window.localStorage.setItem('aos-client-last-contact', JSON.stringify(latest))
    } catch {}
    if (logged.followUpDate) {
      try {
        const saved = JSON.parse(window.localStorage.getItem('aos:followups') ?? '[]') as string[][]
        const clientName = client.name
        const followUp = [logged.nextStep || `Follow up after ${logged.channel}`, clientName, new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeZone: 'Africa/Nairobi' }).format(new Date(`${logged.followUpDate}T12:00:00`)), logged.channel, 'Medium', client.stylist]
        window.localStorage.setItem('aos:followups', JSON.stringify([followUp, ...saved]))
      } catch {}
    }
    setCommunicationForm({ channel: 'WhatsApp', direction: 'Incoming', date: new Date().toISOString().slice(0, 10), summary: '', nextStep: '', followUpDate: '' })
  }

  const addMilestone = (event: React.FormEvent) => {
    event.preventDefault()
    if (!milestoneForm.title.trim() || !milestoneForm.before.trim() || !milestoneForm.after.trim()) return
    const photos = docs.filter((doc) => selectedPhotos.includes(doc.id) && doc.consent && doc.src).slice(0, 2).map((doc) => ({ id: doc.id, name: doc.name, src: doc.src!, consent: true }))
    const milestone: StyleMilestone = { ...milestoneForm, date: new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeZone: 'Africa/Nairobi' }).format(new Date(`${milestoneForm.date}T12:00:00`)), id: crypto.randomUUID(), clientId: id, photos }
    setMilestones((current) => [milestone, ...current])
    setMilestoneForm({ title: '', before: '', after: '', date: new Date().toISOString().slice(0, 10) })
    setSelectedPhotos([])
  }

  const draftRecap = () => {
    const recent = milestones.slice(0, 5)
    setSelectedMilestones(recent.map((item) => item.id))
    setSelectedPhotos(recent.flatMap((item) => item.photos.filter((photo) => photo.consent).map((photo) => photo.id)))
    setRecapText(`${client.name}’s style journey: ${recent.map((item) => `${item.title.toLowerCase()} — ${item.after}`).join(' ')}`)
  }

  useEffect(() => { if (prepareRecap) { setActiveTab('Timeline'); draftRecap() } }, [prepareRecap])

  const approveRecap = () => {
    if (!recapText.trim()) return
    setRecaps((current) => [{ id: crypto.randomUUID(), period: recapPeriod, milestoneIds: selectedMilestones, photoIds: selectedPhotos, text: recapText.trim(), status: 'Approved' }, ...current])
  }

  const copyRecapLink = async (recap: Recap) => {
    try {
      const token = crypto.randomUUID()
      const photos = docs.filter((doc) => recap.photoIds.includes(doc.id) && doc.isImage && doc.consent && doc.src).map(({ name, src }) => ({ name, src }))
      const journey = milestones.filter((milestone) => recap.milestoneIds.includes(milestone.id)).map(({ title, date, before, after }) => ({ title, date, before, after }))
      const payload = new TextEncoder().encode(JSON.stringify({ client: client.name, period: recap.period, text: recap.text, journey, photos }))
      const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt'])
      const iv = crypto.getRandomValues(new Uint8Array(12))
      const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, payload)
      const rawKey = await crypto.subtle.exportKey('raw', key)
      const toBase64Url = (bytes: Uint8Array) => {
        let binary = ''
        for (let offset = 0; offset < bytes.length; offset += 8192) binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192))
        return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
      }
      const fragment = [new Uint8Array(rawKey), iv, new Uint8Array(encrypted)].map(toBase64Url).join('.')
      const link = `${window.location.origin}/recap/${token}#${fragment}`
      if (link.length > 1_800_000) throw new Error('This recap is too large to share as a link. Try including fewer or smaller photos.')
      await navigator.clipboard.writeText(link)
      setToastMessage('Encrypted recap link copied. Its contents are only readable with the full link.')
      logShare(recap, 'WhatsApp', 'Encrypted recap link copied')
    } catch (error) {
      setToastMessage(error instanceof Error ? error.message : 'Could not create a recap link. Try again.')
    }
  }

  const downloadRecapImage = (recap: Recap) => {
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    canvas.height = 630
    const context = canvas.getContext('2d')
    if (!context) return
    context.fillStyle = '#f6f4ef'; context.fillRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = '#283b34'; context.font = '600 30px sans-serif'; context.fillText('ACADEMY OF STYLE', 72, 90)
    context.font = '600 52px sans-serif'; context.fillText(`${client.name} · Style journey`, 72, 175)
    context.font = '30px sans-serif'; context.fillStyle = '#283b34'
    const words = recap.text.split(' '); let line = ''; let y = 250
    for (const word of words) { const next = `${line}${word} `; if (context.measureText(next).width > 1040) { context.fillText(line, 72, y); line = `${word} `; y += 48 } else line = next }
    if (line) context.fillText(line, 72, y)
    const link = document.createElement('a'); link.download = `${client.name.toLowerCase().replaceAll(' ', '-')}-recap.png`; link.href = canvas.toDataURL('image/png'); link.click()
    setToastMessage('Recap image downloaded. Nothing was sent.')
    logShare(recap, 'WhatsApp', 'Recap image downloaded for sharing')
  }

  const logShare = (recap: Recap, channel: string, summary: string) => setCommunications((current) => [{ id: crypto.randomUUID(), channel, direction: 'Outgoing', date: new Date().toISOString().slice(0, 10), summary, nextStep: `Shared ${recap.period} recap`, owner: client.stylist }, ...current])

  const addWardrobeItem = (event: React.FormEvent) => {
    event.preventDefault()
    if (!wardrobeName.trim()) return
    setWardrobe((current) => [...current, { id: crypto.randomUUID(), name: wardrobeName.trim(), brand: '', category: 'Top', condition: 'Good', decision: 'Keep', notes: '' }])
    setWardrobeName('')
  }

  const roleRestricted = roleCode === 'legal' || roleCode === 'tech' || (roleCode === 'stylist' && client?.stylist !== 'Akinyi Odhiambo' && !showAll)
  if (roleRestricted) return <main className="client-detail-page client-not-found"><section className="detail-card"><p className="eyebrow">Role preview</p><h1>Client details are not available</h1><p>This preview role does not have access to this client profile.</p><Link href={`/?as=${roleCode}`} className="detail-outline">Back to workspace</Link></section></main>
  if (!client) return <main className="client-detail-page client-not-found"><section className="detail-card"><p className="eyebrow">Client directory</p><h1>Client not found</h1><p>That client profile does not exist in the current sample workspace.</p><Link href="/" className="detail-outline">Back to Clients</Link></section></main>

  return <main className="client-detail-page">
    {storageMessage && <p className="storage-message" role="status">{storageMessage}</p>}
    <header className="client-detail-topbar">
      <Link href={`/?as=${roleCode}`} className="client-back"><ArrowLeft size={16} /> Back to workspace</Link>
      {testPath && <a href={testPath} className="detail-outline" style={{ marginLeft: 'auto', marginRight: 12 }}>My test tasks</a>}
      <div className="detail-role"><span className="detail-avatar">{client.stylist.split(' ').map((p) => p[0]).join('')}</span><span style={{ fontSize: 10 }}>{client.stylist}</span></div>
    </header>
    <div className="client-detail-shell">
      <div className="client-detail-hero">
        <div className="detail-client-avatar">{client.initials}</div>
        <div className="detail-client-title">
          <p className="eyebrow">Client relationship · {client.segment}</p>
          <h1>{client.name}</h1>
          <p>{client.role} · {client.location}</p>
          <div className="detail-tags">{client.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
        </div>
        <div className="detail-actions">
          <button type="button" onClick={() => setSendFormOpen(true)}><ClipboardList size={14} /> Send intake form</button>
          {id === 'tendai' && <button type="button" onClick={() => setReviewOpen(true)}><Check size={14} /> Review answers</button>}
          <button type="button" onClick={() => setActiveTab('Timeline')} aria-label="Add timeline entry"><Plus size={14} /> Timeline entry</button>
          <button className="detail-primary" onClick={() => setActiveTab('Documents')}><FileText size={14} /> Document</button>
        </div>
      </div>

      <nav className="client-detail-tabs" aria-label="Client details">
        {tabs.map((tab) => <button key={tab} type="button" className={activeTab === tab ? 'active' : ''} onClick={() => setActiveTab(tab)}>{tab}</button>)}
      </nav>

      {activeTab === 'Overview' && <section className="detail-grid">
        <article className="detail-card">
          <div className="detail-card-heading"><div><p className="eyebrow">Services taken</p><h2 style={{ fontSize: 20 }}>Service history</h2></div></div>
          {servicePurchases.filter((purchase) => purchase.clientName === client.name).map((purchase) => <div className="detail-stat" key={`${purchase.service}-${purchase.date}`}><span>{purchase.service}<small style={{ display: 'block' }}>{purchase.date} · {purchase.status}</small></span><strong>KES {purchase.price.toLocaleString('en-KE')}</strong></div>)}
        </article>
        <article className="detail-card detail-wide">
          <div className="detail-card-heading"><div><p className="eyebrow">Client journey</p><h2 style={{ fontSize: 20 }}>Journey</h2></div><CalendarDays size={16} /></div>
          <div className="detail-stat"><span>Journey started</span><strong>{milestones.length ? [...milestones].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0].date : 'Not recorded'}</strong></div>
          <div className="detail-stat"><span>Milestones</span><strong>{milestones.length}</strong></div>
          <div className="detail-stat"><span>Confidence level</span><strong>{profile.confidence || 'Building'}</strong></div>
          <div className="detail-stat"><span>Wardrobe direction</span><strong>{profile.aesthetic || client.tags.join(' · ')}</strong></div>
        </article>
        <article className="detail-card detail-wide">
          <div className="detail-card-heading"><p className="eyebrow">Style snapshot</p><ArrowUpRight size={16} /></div>
          <div className="snapshot-tags">{client.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          <p>{client.note}</p>
          {profile.goals && <p style={{ marginTop: 10 }}><strong style={{ color: 'var(--aos-black)' }}>Current goal: </strong>{profile.goals}</p>}
        </article>
        <article className="detail-card">
          <p className="eyebrow">Relationship health</p>
          <HealthScorePanel client={client} className="health-score-trigger detail-number">{client.healthScore}%</HealthScorePanel>
          <p>{client.health} · Last contact {communications[0]?.date ? new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeZone: 'Africa/Nairobi' }).format(new Date(`${communications[0].date}T12:00:00`)) : client.lastContact}</p>
          <div className="health-bar"><span style={{ width: `${client.healthScore}%` }} /></div>
        </article>
        <article className="detail-card">
          <p className="eyebrow">Client profile</p>
          <div className="detail-stat"><span>Owner</span><strong>{client.stylist}</strong></div>
<div className="detail-stat"><span>Lifetime value</span><strong>KES {getClientLifetimeValue(client.name).toLocaleString('en-KE')}</strong></div>
          <div className="detail-stat"><span>Next action</span><strong>{client.nextAction}</strong></div>
          <div className="detail-stat"><span>Wardrobe items logged</span><strong>{wardrobe.length}</strong></div>
          <div className="detail-stat"><span>Documents on file</span><strong>{docs.length}</strong></div>
        </article>
      </section>}

      {activeTab === 'Client profile' && <section className="detail-card" style={{ marginTop: 0 }}>
        <div className="detail-card-heading"><div><p className="eyebrow">Complete client profile</p><h2 style={{ fontSize: 20 }}>Personal information</h2></div></div>
        <p style={{ marginTop: -6 }}>Editable and permanent — changes are saved to this client's record instead of overwritten.</p>
        <div className="profile-form-grid">
          <label>Age<input value={profile.age} onChange={(e) => setProfile({ age: e.target.value })} placeholder="e.g. 41" /></label>
          <label>Birthday<input value={profile.birthday} onChange={(e) => setProfile({ birthday: e.target.value })} placeholder="e.g. March 14" /></label>
          <label>Occupation<input value={profile.occupation} onChange={(e) => setProfile({ occupation: e.target.value })} placeholder={client.role.split(',')[0]} /></label>
          <label>Industry<input value={profile.industry} onChange={(e) => setProfile({ industry: e.target.value })} /></label>
          <label>Company<input value={profile.company} onChange={(e) => setProfile({ company: e.target.value })} /></label>
          <label>Position<input value={profile.position} onChange={(e) => setProfile({ position: e.target.value })} /></label>
          <label>Location<input value={profile.location} onChange={(e) => setProfile({ location: e.target.value })} placeholder={client.location} /></label>
          <label>Family status<input value={profile.familyStatus} onChange={(e) => setProfile({ familyStatus: e.target.value })} /></label>
          <label className="profile-wide">Lifestyle summary<textarea value={profile.lifestyle} onChange={(e) => setProfile({ lifestyle: e.target.value })} placeholder="Travel cadence, daily routine, social calendar…" /></label>
        </div>

        <div className="detail-card-heading" style={{ marginTop: 26 }}><div><h2 style={{ fontSize: 20 }}>Style identity</h2></div></div>
        <div className="profile-form-grid">
          <label>Personal style<input value={profile.personalStyle} onChange={(e) => setProfile({ personalStyle: e.target.value })} placeholder={client.tags.join(', ')} /></label>
          <label>Preferred aesthetic<input value={profile.aesthetic} onChange={(e) => setProfile({ aesthetic: e.target.value })} /></label>
          <label>Confidence level<select value={profile.confidence} onChange={(e) => setProfile({ confidence: e.target.value })}><option value="">Not set</option><option>Low</option><option>Building</option><option>Confident</option><option>Very confident</option></select></label>
          <label className="profile-wide">Style aspirations<textarea value={profile.aspirations} onChange={(e) => setProfile({ aspirations: e.target.value })} /></label>
          <label className="profile-wide">Current style challenges<textarea value={profile.challenges} onChange={(e) => setProfile({ challenges: e.target.value })} /></label>
          <label className="profile-wide">Style goals<textarea value={profile.goals} onChange={(e) => setProfile({ goals: e.target.value })} /></label>
          <label className="profile-wide">Vision for transformation<textarea value={profile.vision} onChange={(e) => setProfile({ vision: e.target.value })} placeholder={client.note} /></label>
        </div>
      </section>}

      {activeTab === 'Physical profile' && <section className="detail-card" style={{ marginTop: 0 }}>
        <div className="detail-card-heading"><div><p className="eyebrow">Physical profile</p><h2 style={{ fontSize: 20 }}>Reference images</h2></div></div>
        <p style={{ marginTop: -6 }}>Photo references only for this build — measurements, colour analysis, and size history are tracked in the Style/Colour reports under Documents instead.</p>
        <div className="wardrobe-import-bar">
          <div><p className="eyebrow">Category</p><select value={physicalCategory} onChange={(e) => setPhysicalCategory(e.target.value)}>{physicalCategories.map((c) => <option key={c}>{c}</option>)}</select></div>
          <label className="secondary-button wardrobe-upload"><Plus size={14} /> Upload images<input type="file" accept="image/*" multiple onChange={uploadPhysicalImages} /></label>
        </div>
        {physicalImages.length ? <div className="wardrobe-image-grid" style={{ marginTop: 16 }}>{physicalImages.map((img) => <figure key={img.id}><img src={img.src} alt={img.name} /><figcaption>{img.category}</figcaption><button type="button" onClick={() => setPhysicalImages((current) => current.filter((i) => i.id !== img.id))} aria-label={`Remove ${img.name}`}><X size={13} /></button></figure>)}</div>
          : <div className="panel empty-wardrobe" style={{ marginTop: 16 }}><ImageIcon size={22} /><h2>No reference images yet</h2><p>Upload front, side, back, or fit-reference photos to build this client's physical profile.</p></div>}
      </section>}

      {activeTab === 'Wardrobe' && <section className="detail-card client-wardrobe-overview" style={{ marginTop: 0 }}>
        <div className="detail-card-heading"><div><p className="eyebrow">Wardrobe intelligence</p><h2 style={{ fontSize: 20 }}>{client.name}&apos;s wardrobe</h2></div><span className="wardrobe-direction">{wardrobeProfile.direction}</span></div>
        <div className="client-wardrobe-counts"><div><span>Total</span><strong>{wardrobe.length}</strong></div><div><span>Active</span><strong>{activeWardrobeCount}</strong></div>{Array.from(new Set(wardrobe.map((item) => item.category))).map((category) => <div key={category}><span>{category}</span><strong>{wardrobe.filter((item) => item.category === category).length}</strong></div>)}{Array.from(new Set(wardrobe.map((item) => item.decision))).map((decision) => <div key={decision}><span>{decision}</span><strong>{wardrobe.filter((item) => item.decision === decision).length}</strong></div>)}</div>
        <div className="client-wardrobe-health"><div className="client-wardrobe-health-title"><p className="eyebrow">Wardrobe health</p><strong>{wardrobeHealthLabel}</strong></div><div className="wardrobe-health-ring" style={{ background: `conic-gradient(var(--aos-green) ${wardrobeHealth * 3.6}deg, var(--aos-line-15) 0deg)` }}><div><strong>{wardrobeHealth}</strong><span>/100</span></div></div><div className="wardrobe-health-details">{[['Alignment', wardrobeProfile.alignment], ['Readiness', wardrobeProfile.readiness], ['Gap closure', wardrobeProfile.gapClosure], ['Purchase discipline', wardrobeProfile.purchaseDiscipline]].map(([label, value]) => <div className="wardrobe-score-row" key={label}><span>{label}</span><i><b style={{ width: `${value}%` }} /></i><strong>{value}</strong></div>)}</div></div>
        <div className="wardrobe-grid" style={{ marginTop: 18 }}>{wardrobe.map((item) => <article className="panel wardrobe-card" key={item.id}>{item.photos?.map((photo) => <img className="wardrobe-item-photo" src={photo.src} alt={photo.name || item.name} key={photo.id} />)}<h3>{item.name}</h3><p>{item.brand || 'Brand not added'} · {item.category}</p><div className="wardrobe-meta"><span>Condition <b>{item.condition}</b></span><span>Decision <b>{item.decision}</b></span><span>Alignment <b>{item.alignment ?? 'Neutral'}</b></span></div>{item.notes && <p>{item.notes}</p>}</article>)}{wardrobe.length === 0 && <p>No wardrobe items recorded yet.</p>}</div>
        <Link href={`/?client=${id}&view=Wardrobe%20audit&as=${roleCode}${showAll ? '&all=1' : ''}`} className="detail-outline" style={{ marginTop: 16, display: 'inline-flex' }}>Open full wardrobe audit <ArrowUpRight size={13} /></Link>
      </section>}

      {activeTab === 'Timeline' && <section className="detail-card timeline-card" style={{ marginTop: 0 }}>
        <div className="detail-card-heading"><div><p className="eyebrow">Complete relationship history</p><h2>Every interaction, in context</h2></div><span style={{ fontSize: 10, color: 'var(--aos-text-70)' }}>{milestones.length + communications.length + interactions.length} recorded</span></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '12px 0' }}>{['All', 'Milestones', 'Communications'].map((filter) => <button key={filter} type="button" className="detail-outline" aria-pressed={timelineFilter === filter} onClick={() => setTimelineFilter(filter)}>{filter}</button>)}</div>
        {timelineFilter !== 'Communications' && [...milestones].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((item) => <article className="detail-interaction" key={item.id}><div className="interaction-icon" style={{ background: '#b38a3b' }}><Check size={14} /></div><div><div className="interaction-title"><strong>{item.title}</strong><time>{item.date}</time></div><p>{item.before} → {item.after}</p>{item.photos.slice(0, 2).map((photo) => <img key={photo.id} src={photo.src} alt={photo.name} style={{ width: 72, height: 72, objectFit: 'cover', marginRight: 8 }} />)}</div></article>)}
        {timelineFilter !== 'Milestones' && [...communications.map((entry) => ({ id: entry.id, date: entry.date, title: `${entry.direction} ${entry.channel}`, summary: entry.summary, meta: `${entry.owner} · ${entry.nextStep || 'No next step'}` })), ...interactions.map((entry) => ({ id: entry.id, date: entry.date, title: entry.title, summary: entry.summary, meta: `${entry.type} · ${entry.owner} · ${entry.outcome}` }))].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((item) => <article className="detail-interaction" key={`com-${item.id}`}><div className="interaction-icon"><MessageCircle size={14} /></div><div><div className="interaction-title"><strong>{item.title}</strong><time>{item.date}</time></div><p>{item.summary}</p><small>{item.meta}</small></div></article>)}
        <form className="interaction-form" onSubmit={addMilestone} style={{ marginTop: 18 }}>
          <label>Milestone date<input type="date" value={milestoneForm.date} onChange={(event) => setMilestoneForm({ ...milestoneForm, date: event.target.value })} required /></label>
          <label>Milestone<input value={milestoneForm.title} onChange={(event) => setMilestoneForm({ ...milestoneForm, title: event.target.value })} placeholder="e.g. First outfit formula" required /></label>
          <label className="interaction-wide">Before<textarea value={milestoneForm.before} onChange={(event) => setMilestoneForm({ ...milestoneForm, before: event.target.value })} required /></label>
          <label className="interaction-wide">After<textarea value={milestoneForm.after} onChange={(event) => setMilestoneForm({ ...milestoneForm, after: event.target.value })} required /></label>
          <label className="interaction-wide">Consented photos (up to 2)<select multiple value={selectedPhotos} onChange={(event) => setSelectedPhotos(Array.from(event.target.selectedOptions, (option) => option.value).slice(0, 2))}>{docs.filter((doc) => doc.isImage && doc.src && doc.consent).map((doc) => <option key={doc.id} value={doc.id}>{doc.name}</option>)}</select></label>
          <button className="secondary-button" type="submit"><Plus size={14} /> Add milestone</button>
        </form>
        <div className="detail-card-heading" style={{ marginTop: 24 }}><div><p className="eyebrow">Client recap</p><h2 style={{ fontSize: 20 }}>Draft a journey recap</h2></div></div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'end', flexWrap: 'wrap', margin: '12px 0' }}><label>Period<select value={recapPeriod} onChange={(event) => setRecapPeriod(event.target.value)}><option>Last 7 days</option><option>Last 30 days</option><option>Last 90 days</option><option>Full journey</option></select></label><button type="button" className="secondary-button" onClick={draftRecap}>Prepare recap</button></div>
        <div>{milestones.map((item) => <label key={`recap-${item.id}`} style={{ display: 'block', margin: '6px 0' }}><input type="checkbox" checked={selectedMilestones.includes(item.id)} onChange={(event) => setSelectedMilestones((current) => event.target.checked ? [...current, item.id] : current.filter((id) => id !== item.id))} /> {item.title} · {item.date}</label>)}</div>
        {milestones.flatMap((item) => item.photos.filter((photo) => photo.consent).map((photo) => ({ ...photo, milestone: item.title }))).map((photo) => <label key={`photo-${photo.id}`} style={{ display: 'block', margin: '6px 0' }}><input type="checkbox" checked={selectedPhotos.includes(photo.id)} onChange={(event) => setSelectedPhotos((current) => event.target.checked ? [...current, photo.id] : current.filter((id) => id !== photo.id))} /> Photo: {photo.name} · {photo.milestone}</label>)}
        <label style={{ display: 'block', marginTop: 10 }}>Drafted text<textarea value={recapText} onChange={(event) => setRecapText(event.target.value)} rows={4} /></label><button type="button" className="secondary-button" style={{ marginTop: 8 }} onClick={approveRecap}><Check size={14} /> Approve recap</button>
        {recaps.map((recap) => <article className="detail-interaction" key={recap.id}><div><strong>{recap.period} recap · {recap.status}</strong><p>{recap.text}</p><button type="button" className="detail-outline" onClick={() => copyRecapLink(recap)}><Copy size={13} /> Copy private link</button><button type="button" className="detail-outline" style={{ marginLeft: 8 }} onClick={() => downloadRecapImage(recap)}><Download size={13} /> Download WhatsApp image</button></div></article>)}
        {toastMessage && <p role="status" style={{ marginTop: 8 }}>{toastMessage}</p>}
      </section>}

      {activeTab === 'Projects' && <section className="detail-card" style={{ marginTop: 0 }}>
        <WalletCards size={18} />
        <p className="eyebrow">Projects & deliverables</p>
        <h2>Active engagements</h2>
        <p>{client.nextAction} is the current priority. Full project boards, tasks, and vendor tracking live in the workspace Projects view.</p>
        <Link href={`/?as=${roleCode}&view=Projects`} className="detail-outline" style={{ marginTop: 12, display: 'inline-flex' }}>View project history <ArrowUpRight size={13} /></Link>
      </section>}

      {activeTab === 'Documents' && <section className="detail-card" style={{ marginTop: 0 }}>
        <div className="detail-card-heading"><div><p className="eyebrow">Client documents</p><h2 style={{ fontSize: 20 }}>Everything lives in this client's record</h2></div></div>
        <div className="wardrobe-import-bar">
          <div><p className="eyebrow">Document type</p><select value={docCategory} onChange={(e) => setDocCategory(e.target.value)}>{docCategories.map((c) => <option key={c}>{c}</option>)}</select></div>
          <label className="secondary-button wardrobe-upload"><Plus size={14} /> Upload document<input type="file" multiple onChange={uploadDocs} /></label>
        </div>
        {docs.length ? <div className="doc-grid" style={{ marginTop: 16 }}>{docs.map((doc) => <article className="panel doc-card" key={doc.id}>
          {doc.isImage && doc.src ? <img src={doc.src} alt={doc.name} className="doc-thumb" /> : <div className="doc-thumb doc-thumb-file"><FileText size={22} /></div>}
          <div className="doc-card-body"><button type="button" className="text-button" title={doc.name} onClick={() => { if (doc.category === 'Lookbook' && doc.content) { const url = URL.createObjectURL(new Blob([doc.content], { type: 'text/html' })); window.open(url, '_blank', 'noopener,noreferrer'); window.setTimeout(() => URL.revokeObjectURL(url), 60_000); return } setToastMessage(`${doc.name} · ${doc.category} for ${client.name}`) }}>{doc.name}</button><span className="doc-tag">{doc.category}</span><small>{doc.date} · {doc.owner}</small>{doc.isImage && <button type="button" className="text-button" aria-pressed={Boolean(doc.consent)} onClick={() => setDocs((current) => current.map((entry) => entry.id === doc.id ? { ...entry, consent: !entry.consent } : entry))}>{doc.consent ? 'Client consent recorded' : 'Record client consent'}</button>}</div>
          <button type="button" className="doc-remove" onClick={() => setDocs((current) => current.filter((d) => d.id !== doc.id))} aria-label={`Remove ${doc.name}`}><Trash2 size={13} /></button>
        </article>)}</div>
          : <div className="panel empty-wardrobe" style={{ marginTop: 16 }}><FileText size={22} /><h2>No documents yet</h2><p>Upload agreements, invoices, reports, mood boards, or images — everything stays attached to {client.name}'s record.</p></div>}
        <p style={{ marginTop: 14, color: 'var(--aos-text-70)', fontSize: 10 }}>Image files preview here directly. Other file types are logged with their name and category as a record — this prototype stores everything in the browser, so a production build needs real file storage behind this list.</p>
      </section>}

      {activeTab === 'Communications' && <section className="detail-card" style={{ marginTop: 0 }}>
        <div className="detail-card-heading"><div><p className="eyebrow">Communication history</p><h2 style={{ fontSize: 20 }}>Log communication</h2></div></div>
        <form className="interaction-form" onSubmit={addCommunication}>
          <label>Channel<select value={communicationForm.channel} onChange={(event) => setCommunicationForm({ ...communicationForm, channel: event.target.value })}>{['WhatsApp', 'Call', 'Email', 'In person', 'Instagram'].map((channel) => <option key={channel}>{channel}</option>)}</select></label>
          <label>Direction<select value={communicationForm.direction} onChange={(event) => setCommunicationForm({ ...communicationForm, direction: event.target.value as 'Incoming' | 'Outgoing' })}><option>Incoming</option><option>Outgoing</option></select></label>
          <label>Date<input type="date" value={communicationForm.date} onChange={(event) => setCommunicationForm({ ...communicationForm, date: event.target.value })} required /></label>
          <label className="interaction-wide">Summary<textarea value={communicationForm.summary} onChange={(event) => setCommunicationForm({ ...communicationForm, summary: event.target.value })} required /></label>
          <label>Next step<input value={communicationForm.nextStep} onChange={(event) => setCommunicationForm({ ...communicationForm, nextStep: event.target.value })} /></label>
          <label>Optional follow-up date<input type="date" value={communicationForm.followUpDate} onChange={(event) => setCommunicationForm({ ...communicationForm, followUpDate: event.target.value })} /></label>
          <button className="secondary-button" type="submit"><Plus size={14} /> Log communication</button>
        </form>
        <div className="detail-card-heading" style={{ marginTop: 20 }}><div><p className="eyebrow">Copy-ready messages</p><h2 style={{ fontSize: 18 }}>Message templates</h2></div></div>
        <p>Copy a draft into WhatsApp yourself. Nothing is sent from this system.</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '10px 0 18px' }}>{[
          ['Check-in', `Hi ${client.name.split(' ')[0]}, just checking in on how your new outfit formulas are feeling in everyday life. Is there anything you would like us to adjust?`],
          ['Appointment reminder', `Hi ${client.name.split(' ')[0]}, a friendly reminder about your upcoming style appointment. Please let us know if you need to adjust the time.`],
          ['Birthday wishes', `Happy birthday, ${client.name.split(' ')[0]}! Wishing you a wonderful year ahead, full of confidence and moments that feel entirely you.`],
        ].map(([title, message]) => <button key={title} type="button" className="detail-outline" onClick={async () => { await navigator.clipboard.writeText(message); setToastMessage(`${title} copied. Nothing was sent.`) }}><Copy size={13} /> Copy {title}</button>)}</div>
        <div className="detail-card-heading"><div><p className="eyebrow">History</p><h2 style={{ fontSize: 20 }}>Recent communications</h2></div></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '10px 0' }}>{['All', 'WhatsApp', 'Call', 'Email', 'In person', 'Instagram'].map((channel) => <button key={channel} type="button" className="detail-outline" aria-pressed={communicationFilter === channel} onClick={() => setCommunicationFilter(channel)}>{channel}</button>)}</div>
        {[...communications].filter((entry) => communicationFilter === 'All' || entry.channel === communicationFilter).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).length ? [...communications].filter((entry) => communicationFilter === 'All' || entry.channel === communicationFilter).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((entry) => <article className="detail-interaction" key={entry.id}>
          <div className="interaction-icon">{entry.channel === 'Email' ? <Mail size={14} /> : entry.channel === 'Call' ? <Phone size={14} /> : entry.channel === 'Instagram' ? <Camera size={14} /> : entry.channel === 'In person' ? <MapPin size={14} /> : <MessageCircle size={14} />}</div>
          <div><div className="interaction-title"><strong>{entry.direction} · {entry.channel}</strong><time>{entry.date}</time></div><p>{entry.summary}</p><small>{entry.owner}{entry.nextStep ? ` · Next: ${entry.nextStep}` : ''}{entry.followUpDate ? ` · Follow-up ${entry.followUpDate}` : ''}</small></div>
        </article>) : <p style={{ color: 'var(--aos-text-70)', fontSize: 11, padding: '16px 0' }}>No communications recorded for this filter yet.</p>}
        {toastMessage && <p role="status">{toastMessage}</p>}
      </section>}

      {activeTab === 'Payments' && <section className="detail-card" style={{ marginTop: 0 }}>
        <div className="detail-card-heading"><div><p className="eyebrow">Payments & lifetime value</p><h2 style={{ fontSize: 20 }}>Financial summary</h2></div></div>
        <div className="detail-stat"><span>Lifetime value</span><strong>KES {getClientLifetimeValue(client.name).toLocaleString('en-KE')}</strong></div>
        <div className="detail-stat"><span>Relationship stage</span><strong>{client.health}</strong></div>
        <div className="detail-stat"><span>Next action</span><strong>{client.nextAction}</strong></div>
        <p style={{ marginTop: 14 }}>Invoices and receipts for {client.name} are stored under Documents. Full accounts-receivable tracking is in the workspace Finance view.</p>
        {roleCode !== 'stylist' && <Link href={`/?as=${roleCode}&view=Finance`} className="detail-outline" style={{ marginTop: 4, display: 'inline-flex' }}>Open finance workspace <ArrowUpRight size={13} /></Link>}
      </section>}
    </div>
    {sendFormOpen && <div className="modal-backdrop" onClick={() => setSendFormOpen(false)}><section className="profile-modal aos-form-modal" role="dialog" aria-modal="true" aria-label="Send intake form" onClick={(event) => event.stopPropagation()}><button type="button" className="modal-close" aria-label="Close" onClick={() => setSendFormOpen(false)}><X size={18} /></button><div className="modal-header"><div><p className="eyebrow">Client forms</p><h2>Send intake form</h2></div></div><p className="aos-modal-copy">Choose a form to send to {client.name}. Sending is recorded in this browser prototype.</p><div className="aos-send-form-list">{['Intake questionnaire', 'Style Assessment Diagnostic'].map((formName) => <button type="button" key={formName} className={`aos-send-form-option ${selectedForm === formName ? 'selected' : ''}`} onClick={() => setSelectedForm(formName)}><span><b>{formName}</b><small>{formName === 'Intake questionnaire' ? 'Client context and style preferences' : 'Style identity and diagnostic responses'}</small></span><span className={`aos-form-status ${id === 'tendai' && formName === 'Intake questionnaire' ? 'status-needs-review' : formNotice.includes(formName) ? 'status-sent' : 'status-sent'}`}>{id === 'tendai' && formName === 'Intake questionnaire' ? 'Needs review' : formNotice.includes(formName) ? 'Sent' : 'Sent'}</span></button>)}</div>{formNotice && <p className="aos-send-confirmation" role="status">{formNotice}</p>}<div className="modal-footer"><button type="button" className="secondary-button" onClick={() => setSendFormOpen(false)}>Cancel</button><button type="button" className="primary-button" onClick={sendIntakeForm}><ClipboardList size={14} /> Send form</button></div></section></div>}
    {reviewOpen && <div className="aos-drawer-backdrop" onClick={() => setReviewOpen(false)}><aside className="aos-project-drawer aos-review-drawer" role="dialog" aria-modal="true" aria-label="Review answers" onClick={(event) => event.stopPropagation()}><div className="aos-drawer-head"><div><p className="eyebrow">Intake questionnaire · Received today</p><h2>Review answers</h2><small>Tendai Kariuki · 3 profile changes need your decision</small></div><button className="icon-button" type="button" aria-label="Close review answers" onClick={() => setReviewOpen(false)}><X size={18} /></button></div><div className="aos-review-list">{[{ key: 'occupation', label: 'Occupation', value: 'Senior Legal Counsel' }, { key: 'location', label: 'Location', value: 'Upper Hill, Nairobi' }, { key: 'personalStyle', label: 'Personal style', value: 'Modern classic with polished tailoring' }].map((answer) => <article className="aos-review-answer" key={answer.key}><div className="aos-review-answer-head"><b>{answer.label}</b><span className="aos-form-status status-needs-review">Needs review</span></div><div className="aos-review-values"><div><small>Incoming answer</small><strong>{answer.value}</strong></div><div><small>Current profile</small><strong>{profile[answer.key as keyof Profile] || 'Not set'}</strong></div></div><div className="aos-review-actions"><button type="button" className="primary-button" disabled={reviewDecisions[answer.key] === 'Accepted' || reviewDecisions[answer.key] === 'Kept'} onClick={() => resolveAnswer(answer.key, 'Accepted', answer.value)}><Check size={14} /> {reviewDecisions[answer.key] === 'Accepted' ? 'Accepted' : 'Accept'}</button><button type="button" className="secondary-button" disabled={reviewDecisions[answer.key] === 'Accepted' || reviewDecisions[answer.key] === 'Kept'} onClick={() => resolveAnswer(answer.key, 'Kept', answer.value)}>{reviewDecisions[answer.key] === 'Kept' ? 'Kept' : 'Keep'}</button></div></article>)}</div><button type="button" className="secondary-button" onClick={() => setReviewOpen(false)}>Done reviewing</button></aside></div>}
    {formNotice && <p className="sr-only" role="status">{formNotice}</p>}
  </main>
}
