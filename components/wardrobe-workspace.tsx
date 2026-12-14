'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Check, ImagePlus, Package, Plus, Trash2 } from 'lucide-react'
import type { SampleClient } from '@/lib/sample-data'

type Photo = { id: string; name: string; src: string }
export type WardrobeItem = {
  id: string
  name: string
  brand: string
  category: string
  condition: string
  decision: string
  alignment?: string
  source?: string
  notes: string
  photos?: Photo[]
}
type Gap = { id: string; description: string; category: string; budget: number; priority: string; filledBy: string | null }
type Look = { id: string; name: string; occasion: string; notes: string; itemIds: string[]; photo: string; outfitFormula: boolean }
type Profile = { alignment: number; readiness: number; gapClosure: number; purchaseDiscipline: number; direction: string }

type Props = {
  clients: SampleClient[]
  client: SampleClient
  onClientChange: (id: string) => void
  items: WardrobeItem[]
  onItemsChange: (updater: (items: WardrobeItem[]) => WardrobeItem[]) => void
  profile: Profile
  initialGaps: Gap[]
  initialLooks: Look[]
  onExport: () => void
  onPublish: (title: string, html: string) => void
  onToast: (message: string) => void
}

const categories = ['Top', 'Bottom', 'Dress', 'Suit', 'Outerwear', 'Shoes', 'Bag', 'Wig', 'Undergarment', 'Accessory', 'Jewellery']
const decisions = ['Keep', 'Style', 'Tailor', 'Resell', 'Donate', 'Archive']
const alignments = ['Aligned', 'Neutral', 'Off-direction']
const sources = ['Existing', 'Purchased on list', 'Purchased off list', 'Gift']
const conditions = ['Excellent', 'Good', 'Fair', 'Needs repair']
const emptyItem = { name: '', brand: '', category: 'Top', condition: 'Good', decision: 'Keep', alignment: 'Aligned', source: 'Existing', notes: '' }
const releaseDecisions = new Set(['Resell', 'Donate', 'Archive'])

function compressPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read image'))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error('Could not process image'))
      image.onload = () => {
        const scale = Math.min(1, 1400 / image.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.width * scale))
        canvas.height = Math.max(1, Math.round(image.height * scale))
        const context = canvas.getContext('2d')
        if (!context) return reject(new Error('Could not process image'))
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.78))
      }
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

function selectFiles(event: React.ChangeEvent<HTMLInputElement>, onPhotos: (photos: Photo[]) => void) {
  const files = Array.from(event.target.files ?? [])
  void Promise.all(files.map(async (file) => ({ id: crypto.randomUUID(), name: file.name, src: await compressPhoto(file) })))
    .then(onPhotos)
    .catch(() => window.dispatchEvent(new CustomEvent('aos-storage-error')))
  event.target.value = ''
}

export function WardrobeWorkspace({ clients, client, onClientChange, items, onItemsChange, profile, initialGaps, initialLooks, onExport, onPublish, onToast }: Props) {
  const [loaded, setLoaded] = useState(false)
  const [gapStore, setGapStore] = useState<Record<string, Gap[]>>({})
  const [lookStore, setLookStore] = useState<Record<string, Look[]>>({})
  const [coverStore, setCoverStore] = useState<Record<string, string>>({})
  const [form, setForm] = useState(emptyItem)
  const [pendingPhotos, setPendingPhotos] = useState<Photo[]>([])
  const [gapForm, setGapForm] = useState({ description: '', category: 'Top', budget: '', priority: 'Medium' })
  const [lookForm, setLookForm] = useState({ name: '', occasion: '', notes: '', itemIds: [] as string[], outfitFormula: false })
  const [lookPhoto, setLookPhoto] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All categories')
  const [decisionFilter, setDecisionFilter] = useState('All decisions')
  const [alignmentFilter, setAlignmentFilter] = useState('All alignments')
  const [selectedLookIds, setSelectedLookIds] = useState<string[]>([])
  const [activeSection, setActiveSection] = useState<'audit' | 'gaps' | 'looks' | 'lookbook'>('audit')

  useEffect(() => {
    try {
      const gaps = JSON.parse(localStorage.getItem('aos-wardrobe-gaps-by-client') ?? '{}') as Record<string, Gap[]>
      const looks = JSON.parse(localStorage.getItem('aos-wardrobe-looks-by-client') ?? '{}') as Record<string, Look[]>
      const covers = JSON.parse(localStorage.getItem('aos-wardrobe-lookbook-covers') ?? '{}') as Record<string, string>
      setGapStore({ [client.id]: initialGaps, ...gaps })
      setLookStore({ [client.id]: initialLooks, ...looks })
      setCoverStore(covers)
    } catch {
      setGapStore({ [client.id]: initialGaps })
      setLookStore({ [client.id]: initialLooks })
    } finally {
      setLoaded(true)
    }
  }, [client.id, initialGaps, initialLooks])

  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem('aos-wardrobe-gaps-by-client', JSON.stringify(gapStore))
      localStorage.setItem('aos-wardrobe-looks-by-client', JSON.stringify(lookStore))
      localStorage.setItem('aos-wardrobe-lookbook-covers', JSON.stringify(coverStore))
    } catch {
      onToast('Browser storage is full. Remove an older photo before saving more.')
    }
  }, [gapStore, lookStore, coverStore, loaded, onToast])

  const gaps = gapStore[client.id] ?? initialGaps
  const looks = lookStore[client.id] ?? initialLooks
  const coverTitle = coverStore[client.id] ?? `${client.name} · A Style Lookbook`
  const activeItems = items.filter((item) => !releaseDecisions.has(item.decision))
  const count = (predicate: (item: WardrobeItem) => boolean) => items.filter(predicate).length
  const healthScore = Math.round((profile.alignment + profile.readiness + profile.gapClosure + profile.purchaseDiscipline) / 4)
  const healthLabel = healthScore >= 85 ? 'Working wardrobe' : healthScore >= 70 ? 'On course' : healthScore >= 50 ? 'Needs attention' : 'Off course'
  const filledGaps = gaps.filter((gap) => gap.filledBy).length
  const lookCounts = useMemo(() => looks.reduce<Record<string, number>>((counts, look) => {
    look.itemIds.forEach((id) => { counts[id] = (counts[id] ?? 0) + 1 })
    return counts
  }, {}), [looks])
  const filteredLookItems = items.filter((item) => !releaseDecisions.has(item.decision)
    && (categoryFilter === 'All categories' || item.category === categoryFilter)
    && (decisionFilter === 'All decisions' || item.decision === decisionFilter)
    && (alignmentFilter === 'All alignments' || (item.alignment ?? 'Neutral') === alignmentFilter))
  const selectedLooks = selectedLookIds.map((id) => looks.find((look) => look.id === id)).filter((look): look is Look => Boolean(look))

  const updateGaps = (next: Gap[]) => setGapStore((current) => ({ ...current, [client.id]: next }))
  const updateLooks = (next: Look[]) => setLookStore((current) => ({ ...current, [client.id]: next }))
  const addItem = (event: React.FormEvent) => {
    event.preventDefault()
    if (!form.name.trim()) return
    onItemsChange((current) => [...current, { ...form, id: crypto.randomUUID(), name: form.name.trim(), photos: pendingPhotos }])
    setForm(emptyItem)
    setPendingPhotos([])
    onToast('Wardrobe item saved')
  }
  const addGap = (event: React.FormEvent) => {
    event.preventDefault()
    if (!gapForm.description.trim()) return
    updateGaps([...gaps, { id: crypto.randomUUID(), description: gapForm.description.trim(), category: gapForm.category, budget: Math.max(0, Number(gapForm.budget) || 0), priority: gapForm.priority, filledBy: null }])
    setGapForm({ description: '', category: 'Top', budget: '', priority: 'Medium' })
  }
  const addLook = (event: React.FormEvent) => {
    event.preventDefault()
    if (!lookForm.name.trim() || lookForm.itemIds.length === 0) return
    updateLooks([...looks, { ...lookForm, id: crypto.randomUUID(), name: lookForm.name.trim(), photo: lookPhoto }])
    setLookForm({ name: '', occasion: '', notes: '', itemIds: [], outfitFormula: false })
    setLookPhoto('')
    onToast('Look saved')
  }
  const removeItem = (id: string) => {
    onItemsChange((current) => current.filter((item) => item.id !== id))
    updateGaps(gaps.map((gap) => gap.filledBy === id ? { ...gap, filledBy: null } : gap))
    updateLooks(looks.map((look) => ({ ...look, itemIds: look.itemIds.filter((itemId) => itemId !== id) })))
    onToast('Wardrobe item removed from the audit and related looks')
  }
  const updateItem = (id: string, patch: Partial<WardrobeItem>) => {
    onItemsChange((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item))
    if (patch.decision && releaseDecisions.has(patch.decision)) {
      updateGaps(gaps.map((gap) => gap.filledBy === id ? { ...gap, filledBy: null } : gap))
      updateLooks(looks.map((look) => ({ ...look, itemIds: look.itemIds.filter((itemId) => itemId !== id) })))
    }
  }
  const publishLookbook = () => {
    if (selectedLooks.length === 0) return
    const title = coverTitle.trim() || `${client.name} · A Style Lookbook`
    const pages = selectedLooks.map((look) => {
      const garments = look.itemIds.map((id) => items.find((item) => item.id === id)).filter((item): item is WardrobeItem => Boolean(item))
      return `<section class="look"><h2>${escapeHtml(look.name)}</h2><p>${escapeHtml(look.occasion)}</p>${look.photo ? `<img src="${look.photo}" alt="Styled outfit">` : ''}<h3>Pieces</h3><ul>${garments.map((item) => `<li>${escapeHtml(item.name)} · ${escapeHtml(item.brand || item.category)}</li>`).join('')}</ul><p>${escapeHtml(look.notes)}</p></section>`
    }).join('')
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{margin:0;color:#132c27;font:16px/1.6 Arial,sans-serif}.cover,.look{min-height:90vh;padding:10vh 12vw;box-sizing:border-box;page-break-after:always}.cover{display:flex;flex-direction:column;justify-content:center;background:#f3f7f6}.brand{letter-spacing:.2em;font-size:12px;color:#054d40}.cover h1{font-size:44px}.look img{display:block;max-width:100%;max-height:48vh;object-fit:contain;margin:24px auto}.look h2{font-size:34px}li{margin:8px 0}@media print{.cover,.look{break-after:page}}</style></head><body><section class="cover"><p class="brand">ACADEMY OF STYLE</p><h1>${escapeHtml(title)}</h1><p>Prepared for ${escapeHtml(client.name)}</p></section>${pages}</body></html>`
    onPublish(title, html)
    setSelectedLookIds([])
    onToast('Lookbook published to this client’s Documents')
  }

  return <>
    <header className="page-header"><div><p className="eyebrow">Client setup</p><h1>{client.name}&apos;s wardrobe audit</h1><p>Add, edit, and style the garments in this client&apos;s wardrobe.</p></div><button type="button" className="secondary-button" onClick={onExport}>Export audit</button></header>
    <div className="panel wardrobe-client-picker"><label>Client wardrobe<select value={client.id} onChange={(event) => onClientChange(event.target.value)}>{clients.map((entry) => <option value={entry.id} key={entry.id}>{entry.name}</option>)}</select></label><span>{items.length} items · {activeItems.length} active</span></div>
    <nav className="wardrobe-section-nav" aria-label="Wardrobe workspace sections">{(['audit', 'gaps', 'looks', 'lookbook'] as const).map((section) => <button type="button" className={activeSection === section ? 'active' : ''} aria-pressed={activeSection === section} onClick={() => setActiveSection(section)} key={section}>{section === 'audit' ? 'Wardrobe' : section === 'gaps' ? 'Gap list' : section === 'looks' ? 'Looks' : 'Lookbook'}</button>)}</nav>

    {activeSection === 'audit' && <>
      <div className="panel wardrobe-summary-panel"><div className="wardrobe-counts"><div><span>Total</span><strong>{items.length}</strong></div><div><span>Active</span><strong>{activeItems.length}</strong></div>{categories.filter((category) => count((item) => item.category === category) > 0).map((category) => <div key={category}><span>{category}</span><strong>{count((item) => item.category === category)}</strong></div>)}{decisions.filter((decision) => count((item) => item.decision === decision) > 0).map((decision) => <div key={decision}><span>{decision}</span><strong>{count((item) => item.decision === decision)}</strong></div>)}</div>
        <div className="wardrobe-health-layout"><div className="wardrobe-health-ring" style={{ background: `conic-gradient(var(--moss) ${healthScore * 3.6}deg, var(--aos-line-15) 0deg)` }}><div><strong>{healthScore}</strong><span>/100</span></div></div><div className="wardrobe-health-details"><div className="wardrobe-health-heading"><div><p className="eyebrow">Wardrobe health</p><h2>{healthLabel}</h2></div><span className="wardrobe-direction">{profile.direction}</span></div>{[['Alignment', profile.alignment], ['Readiness', profile.readiness], ['Gap closure', profile.gapClosure], ['Purchase discipline', profile.purchaseDiscipline]].map(([label, value]) => <div className="wardrobe-score-row" key={label}><span>{label}</span><i><b style={{ width: `${value}%` }} /></i><strong>{value}</strong></div>)}</div></div>
      </div>
      <section className="panel wardrobe-audit-panel"><div className="wardrobe-section-heading"><div><p className="eyebrow">Add a garment</p><h2>Wardrobe audit</h2></div><span>{items.length} items saved</span></div>
        <form className="wardrobe-form-grid" onSubmit={addItem}><label>Item name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Ivory silk blouse" /></label><label>Brand<input value={form.brand} onChange={(event) => setForm({ ...form, brand: event.target.value })} placeholder="Brand or maker" /></label><label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label>Condition<select value={form.condition} onChange={(event) => setForm({ ...form, condition: event.target.value })}>{conditions.map((condition) => <option key={condition}>{condition}</option>)}</select></label><label>Decision<select value={form.decision} onChange={(event) => setForm({ ...form, decision: event.target.value })}>{decisions.map((decision) => <option key={decision}>{decision}</option>)}</select></label><label>Alignment<select value={form.alignment} onChange={(event) => setForm({ ...form, alignment: event.target.value })}>{alignments.map((alignment) => <option key={alignment}>{alignment}</option>)}</select></label><label>Source<select value={form.source} onChange={(event) => setForm({ ...form, source: event.target.value })}>{sources.map((source) => <option key={source}>{source}</option>)}</select></label><label className="wardrobe-notes">Notes<textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Fit, styling potential, or audit notes" /></label><label className="wardrobe-photo-upload"><ImagePlus size={15} /> Add item photos<input type="file" accept="image/*" multiple onChange={(event) => selectFiles(event, (photos) => setPendingPhotos((current) => [...current, ...photos]))} /></label>{pendingPhotos.length > 0 && <span className="wardrobe-photo-count">{pendingPhotos.length} photo{pendingPhotos.length === 1 ? '' : 's'} ready</span>}<button className="primary-button" type="submit"><Plus size={15} /> Save garment</button></form>
      </section>
      <div className="wardrobe-filter-row"><strong>Items</strong><label>Category<select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label>Decision<select value={decisionFilter} onChange={(event) => setDecisionFilter(event.target.value)}><option>All decisions</option>{decisions.map((decision) => <option key={decision}>{decision}</option>)}</select></label><label>Alignment<select value={alignmentFilter} onChange={(event) => setAlignmentFilter(event.target.value)}><option>All alignments</option>{alignments.map((alignment) => <option key={alignment}>{alignment}</option>)}</select></label></div>
      <div className="wardrobe-grid">{items.filter((item) => (categoryFilter === 'All categories' || item.category === categoryFilter) && (decisionFilter === 'All decisions' || item.decision === decisionFilter) && (alignmentFilter === 'All alignments' || (item.alignment ?? 'Neutral') === alignmentFilter)).map((item) => <article className="panel wardrobe-card" key={item.id}><div className="wardrobe-card-top"><Package size={18} /><span className="wardrobe-card-status">{item.decision}</span></div>{(item.photos ?? []).map((photo) => <img className="wardrobe-item-photo" src={photo.src} alt={photo.name || item.name} key={photo.id} />)}<h2>{item.name}</h2><p>{item.brand || 'Brand not added'} · {item.category}</p><div className="wardrobe-meta"><span>Condition <b>{item.condition}</b></span><span>Alignment <b>{item.alignment ?? 'Neutral'}</b></span><span>Source <b>{item.source ?? 'Existing'}</b></span><span>{item.notes || 'No notes added'}</span><span>{lookCounts[item.id] ? `In ${lookCounts[item.id]} ${lookCounts[item.id] === 1 ? 'look' : 'looks'}` : 'Not in a look'}</span></div><details className="wardrobe-item-details"><summary>Edit item details</summary><div className="wardrobe-item-edit-grid"><label>Item name<input value={item.name} onChange={(event) => updateItem(item.id, { name: event.target.value })} /></label><label>Brand<input value={item.brand} onChange={(event) => updateItem(item.id, { brand: event.target.value })} /></label><label>Category<select value={item.category} onChange={(event) => updateItem(item.id, { category: event.target.value })}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label>Condition<select value={item.condition} onChange={(event) => updateItem(item.id, { condition: event.target.value })}>{conditions.map((condition) => <option key={condition}>{condition}</option>)}</select></label><label>Decision<select value={item.decision} onChange={(event) => updateItem(item.id, { decision: event.target.value })}>{decisions.map((decision) => <option key={decision}>{decision}</option>)}</select></label><label>Alignment<select value={item.alignment ?? 'Neutral'} onChange={(event) => updateItem(item.id, { alignment: event.target.value })}>{alignments.map((alignment) => <option key={alignment}>{alignment}</option>)}</select></label><label>Source<select value={item.source ?? 'Existing'} onChange={(event) => updateItem(item.id, { source: event.target.value })}>{sources.map((source) => <option key={source}>{source}</option>)}</select></label><label className="item-edit-notes">Notes<textarea value={item.notes} onChange={(event) => updateItem(item.id, { notes: event.target.value })} /></label></div></details><label className="wardrobe-inline-upload"><ImagePlus size={14} /> Add photos<input type="file" accept="image/*" multiple onChange={(event) => selectFiles(event, (photos) => onItemsChange((current) => current.map((entry) => entry.id === item.id ? { ...entry, photos: [...(entry.photos ?? []), ...photos] } : entry)))} /></label><button type="button" className="text-button" onClick={() => removeItem(item.id)}><Trash2 size={13} /> Remove item</button></article>)}{items.length === 0 && <div className="panel empty-wardrobe"><Package size={22} /><h2>No garments added yet</h2><p>Start the audit by recording the pieces that need a decision.</p></div>}</div>
    </>}

    {activeSection === 'gaps' && <section className="panel wardrobe-audit-panel"><div className="wardrobe-section-heading"><div><p className="eyebrow">Wardrobe planning</p><h2>Gap list</h2></div><span>{filledGaps} of {gaps.length} filled</span></div><form className="wardrobe-form-grid" onSubmit={addGap}><label className="wardrobe-notes">Gap description<input required value={gapForm.description} onChange={(event) => setGapForm({ ...gapForm, description: event.target.value })} placeholder="A versatile travel layer" /></label><label>Category<select value={gapForm.category} onChange={(event) => setGapForm({ ...gapForm, category: event.target.value })}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label>Budget (KES)<input min="0" type="number" value={gapForm.budget} onChange={(event) => setGapForm({ ...gapForm, budget: event.target.value })} /></label><label>Priority<select value={gapForm.priority} onChange={(event) => setGapForm({ ...gapForm, priority: event.target.value })}><option>High</option><option>Medium</option><option>Low</option></select></label><button type="submit" className="primary-button"><Plus size={14} /> Add gap</button></form><div className="wardrobe-gap-list">{gaps.map((gap) => <article className="wardrobe-gap-row" key={gap.id}><div><strong>{gap.description}</strong><span>{gap.category} · {gap.priority} priority · KES {gap.budget.toLocaleString('en-KE')}</span></div><label>Filled by<select value={gap.filledBy ?? ''} onChange={(event) => updateGaps(gaps.map((entry) => entry.id === gap.id ? { ...entry, filledBy: event.target.value || null } : entry))}><option value="">Not filled</option>{activeItems.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><button type="button" className="text-button" aria-label={`Remove gap ${gap.description}`} onClick={() => updateGaps(gaps.filter((entry) => entry.id !== gap.id))}><Trash2 size={14} /> Remove</button></article>)}</div></section>}

    {activeSection === 'looks' && <section className="panel wardrobe-audit-panel"><div className="wardrobe-section-heading"><div><p className="eyebrow">Outfit planning</p><h2>Looks</h2></div><span>{looks.length} saved</span></div><form className="wardrobe-form-grid" onSubmit={addLook}><label>Look name<input required value={lookForm.name} onChange={(event) => setLookForm({ ...lookForm, name: event.target.value })} placeholder="Boardroom, at ease" /></label><label>Occasion<input value={lookForm.occasion} onChange={(event) => setLookForm({ ...lookForm, occasion: event.target.value })} placeholder="Board meeting" /></label><label className="wardrobe-notes">Styling notes<textarea value={lookForm.notes} onChange={(event) => setLookForm({ ...lookForm, notes: event.target.value })} /></label><div className="look-item-picker"><p className="eyebrow">Select garments · released items are unavailable</p><div className="look-filter-row"><select aria-label="Filter garments by category" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select><select aria-label="Filter garments by decision" value={decisionFilter} onChange={(event) => setDecisionFilter(event.target.value)}><option>All decisions</option>{decisions.map((decision) => <option key={decision}>{decision}</option>)}</select><select aria-label="Filter garments by alignment" value={alignmentFilter} onChange={(event) => setAlignmentFilter(event.target.value)}><option>All alignments</option>{alignments.map((alignment) => <option key={alignment}>{alignment}</option>)}</select></div><div className="look-item-list">{filteredLookItems.map((item) => <label key={item.id}><input type="checkbox" checked={lookForm.itemIds.includes(item.id)} onChange={(event) => setLookForm((current) => ({ ...current, itemIds: event.target.checked ? [...current.itemIds, item.id] : current.itemIds.filter((id) => id !== item.id) }))} />{item.name}<small>{item.category} · {item.decision} · {item.alignment ?? 'Neutral'}</small></label>)}</div></div><label className="wardrobe-photo-upload"><ImagePlus size={15} /> Outfit photo<input type="file" accept="image/*" onChange={(event) => selectFiles(event, (photos) => setLookPhoto(photos[0]?.src ?? ''))} /></label>{lookPhoto && <img className="look-photo-preview" src={lookPhoto} alt="Selected styled outfit preview" />}<label className="look-formula-toggle"><input type="checkbox" checked={lookForm.outfitFormula} onChange={(event) => setLookForm({ ...lookForm, outfitFormula: event.target.checked })} /> Mark as Outfit formula</label><button type="submit" className="primary-button"><Plus size={14} /> Save look</button></form><div className="wardrobe-look-grid">{looks.map((look) => <article className="panel wardrobe-look-card" key={look.id}>{look.photo && <img src={look.photo} alt={`Styled outfit: ${look.name}`} />}<p className="eyebrow">{look.occasion || 'Everyday'}</p><h3>{look.name}</h3>{look.outfitFormula && <span className="wardrobe-card-status">Outfit formula</span>}<ul>{look.itemIds.map((id) => items.find((item) => item.id === id)?.name).filter(Boolean).map((name) => <li key={name}>{name}</li>)}</ul>{look.notes && <p>{look.notes}</p>}<button type="button" className="text-button" onClick={() => updateLooks(looks.filter((entry) => entry.id !== look.id))}><Trash2 size={13} /> Remove look</button></article>)}</div></section>}

    {activeSection === 'lookbook' && <section className="panel wardrobe-audit-panel"><div className="wardrobe-section-heading"><div><p className="eyebrow">Client deliverable</p><h2>Lookbook</h2></div><span>{selectedLooks.length} selected</span></div><label className="lookbook-cover-title">Cover title<input value={coverTitle} onChange={(event) => setCoverStore((current) => ({ ...current, [client.id]: event.target.value }))} /></label><div className="wardrobe-look-select-list">{looks.map((look) => <div className="wardrobe-look-select-row" key={look.id}><label><input type="checkbox" checked={selectedLookIds.includes(look.id)} onChange={(event) => setSelectedLookIds((current) => event.target.checked ? [...current, look.id] : current.filter((id) => id !== look.id))} />{look.name}<small>{look.occasion || 'Everyday'}</small></label>{selectedLookIds.includes(look.id) && <span className="look-order-controls"><button type="button" aria-label={`Move ${look.name} earlier`} disabled={selectedLookIds.indexOf(look.id) === 0} onClick={() => setSelectedLookIds((current) => move(current, current.indexOf(look.id), current.indexOf(look.id) - 1))}><ArrowUp size={14} /></button><button type="button" aria-label={`Move ${look.name} later`} disabled={selectedLookIds.indexOf(look.id) === selectedLookIds.length - 1} onClick={() => setSelectedLookIds((current) => move(current, current.indexOf(look.id), current.indexOf(look.id) + 1))}><ArrowDown size={14} /></button></span>}</div>)}</div><div className="lookbook-preview"><header><span>ACADEMY OF STYLE</span><p>{coverTitle}</p><small>Prepared for {client.name}</small></header>{selectedLooks.map((look, index) => <article key={look.id}><small>LOOK {index + 1} · {look.occasion || 'Everyday'}</small><h3>{look.name}</h3>{look.photo && <img src={look.photo} alt={`Styled outfit: ${look.name}`} />}<p>{look.itemIds.map((id) => items.find((item) => item.id === id)?.name).filter(Boolean).join(' · ')}</p><p>{look.notes}</p></article>)}</div><button type="button" className="primary-button" onClick={publishLookbook} disabled={selectedLooks.length === 0}><Check size={14} /> Publish to client Documents</button></section>}
  </>
}

function move<T>(items: T[], from: number, to: number) {
  if (from < 0 || to < 0 || from >= items.length || to >= items.length) return items
  const next = [...items]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character)
}
