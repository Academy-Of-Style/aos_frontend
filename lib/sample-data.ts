// Fictional sample data for Academy of Style, a personal styling studio in Nairobi.
// Keep all editable demo content here so it can be replaced with real data later.

export type SampleClient = {
  id: string; name: string; initials: string; role: string; location: string; health: string; healthScore: number
  connection: number; momentum: number; coverage: number; healthReasons: { connection: string; momentum: string; coverage: string }
  lastContact: string; tone: string; segment: string; stylist: string; tags: string[]; note: string; nextAction: string
}

export const teamProfiles = [
  { name: 'Wambui Njoroge', initials: 'WN', role: 'Founder · Stylist', tone: 'ink', focus: 'Wardrobe edits, audits, personal shopping and fittings.', coverage: '3 active relationships', score: '92%' },
  { name: 'Akinyi Odhiambo', initials: 'AO', role: 'Founder · Stylist', tone: 'rose', focus: 'Consultations, Style Assessment Diagnostic, recommendations and aftercare.', coverage: '3 active relationships', score: '88%' },
  { name: 'Kevin Mutua', initials: 'KM', role: 'Administration & Operations', tone: 'sage', focus: 'Bookings, payments, intake forms and campaigns.', coverage: '1 active relationship', score: '84%' },
  { name: 'Daniel Omondi', initials: 'DO', role: 'Legal', tone: 'blue', focus: 'Agreements, consent records and activity review.', coverage: 'Documents & activity', score: '—' },
  { name: 'Samuel Kiprop', initials: 'SK', role: 'Tech', tone: 'sand', focus: 'User roles and form field mappings.', coverage: 'Workspace settings', score: '—' },
]

export const clients: SampleClient[] = [
  { id: 'nyambura', name: 'Nyambura Muthoni', initials: 'NM', role: 'Managing Director, Kijani Collective', location: 'Lavington', health: 'Thriving', healthScore: 94, connection: 95, momentum: 92, coverage: 96, healthReasons: { connection: 'Last contact today, expected every 7 days.', momentum: 'Two open next steps are progressing on schedule.', coverage: 'All four active service areas have current plans.' }, lastContact: 'Today', tone: 'rose', segment: 'Signature', stylist: 'Wambui Njoroge', tags: ['Modern heritage', 'Leadership presence'], note: 'Refining a confident wardrobe for board meetings, travel and public appearances.', nextAction: 'Approve Signature Wardrobe edit' },
  { id: 'baraka', name: 'Baraka Mwangi', initials: 'BM', role: 'Creative Director, Mwangaza Studio', location: 'Westlands', health: 'Excellent', healthScore: 82, connection: 85, momentum: 80, coverage: 80, healthReasons: { connection: 'Last contact yesterday, expected every 7 days.', momentum: 'One agreed next step is moving forward.', coverage: 'Four of five active service areas are covered.' }, lastContact: 'Yesterday', tone: 'sage', segment: 'Project', stylist: 'Akinyi Odhiambo', tags: ['Creative tailoring', 'Smart casual'], note: 'Building a flexible visual language that can move from studio reviews to client dinners.', nextAction: 'Review first edit' },
  { id: 'zawadi', name: 'Zawadi Wekesa', initials: 'ZW', role: 'Founder, Soko Botanicals', location: 'Kilimani', health: 'Excellent', healthScore: 91, connection: 92, momentum: 90, coverage: 90, healthReasons: { connection: 'Last contact today, expected every 7 days.', momentum: 'The next fitting is confirmed and on schedule.', coverage: 'All four active service areas are current; one is awaiting follow-up.' }, lastContact: 'Today', tone: 'sand', segment: 'Project', stylist: 'Wambui Njoroge', tags: ['Soft structure', 'Brand founder'], note: 'Preparing a polished capsule for a product launch and regional travel.', nextAction: 'Confirm fitting date' },
  { id: 'imani', name: 'Imani Njeri', initials: 'IN', role: 'Head of Partnerships, Tawi Health', location: 'Kileleshwa', health: 'At risk', healthScore: 59, connection: 60, momentum: 55, coverage: 63, healthReasons: { connection: 'Last contact 4 days ago, expected every 3 days.', momentum: 'The recommendation is awaiting a client response.', coverage: 'Three of five active service areas are covered, with two gaps.' }, lastContact: '4 days ago', tone: 'blue', segment: 'Prospect', stylist: 'Akinyi Odhiambo', tags: ['New role', 'Executive polish'], note: 'The consultation is promising, but the recommendation needs a clear next step.', nextAction: 'Follow up on recommendation' },
  { id: 'kato', name: 'Kato Ochieng', initials: 'KO', role: 'Product Lead, Rift Labs', location: 'Kileleshwa', health: 'Growing', healthScore: 78, connection: 80, momentum: 75, coverage: 80, healthReasons: { connection: 'Last contact 7 days ago, expected every 7 days.', momentum: 'Quarterly review remains the next agreed action.', coverage: 'Four of five active service areas are covered.' }, lastContact: 'Last week', tone: 'rose', segment: 'Retained', stylist: 'Kevin Mutua', tags: ['Travel capsule', 'Essentialist'], note: 'Maintaining a compact wardrobe that supports frequent regional travel.', nextAction: 'Schedule quarterly review' },
  { id: 'aisha', name: 'Aisha Noor', initials: 'AN', role: 'Commercial Manager, Pwani House', location: 'Nyali, Mombasa', health: 'Excellent', healthScore: 89, connection: 88, momentum: 88, coverage: 92, healthReasons: { connection: 'Last contact 14 days ago, expected every 14 days.', momentum: 'Seasonal wardrobe planning is progressing as expected.', coverage: 'All five service areas are active with current notes.' }, lastContact: '2 weeks ago', tone: 'sand', segment: 'Seasonal', stylist: 'Wambui Njoroge', tags: ['Coastal ease', 'Soft tailoring'], note: 'Preparing a warm-weather edit for client-facing work and events in Mombasa.', nextAction: 'Re-engage for seasonal edit' },
  { id: 'tendai', name: 'Tendai Kariuki', initials: 'TK', role: 'Legal Counsel, Umoja Energy', location: 'Upper Hill', health: 'Growing', healthScore: 75, connection: 75, momentum: 70, coverage: 80, healthReasons: { connection: 'Last contact today, expected every 7 days.', momentum: 'The consultation has been booked and intake is complete.', coverage: 'Four of five active service areas are covered.' }, lastContact: 'Today', tone: 'sage', segment: 'Prospect', stylist: 'Akinyi Odhiambo', tags: ['Courtroom presence', 'Modern classic'], note: 'An Instagram lead with an intake form completed and an initial consultation booked.', nextAction: 'Review intake questionnaire' },
]

export const navGroups = [
  { label: 'Workspace', items: [{ label: 'Workspace', count: undefined }, { label: 'Clients', count: '7' }, { label: 'Pipeline', count: '7' }, { label: 'Projects', count: '5' }, { label: 'Follow-ups', count: '6' }] },
  { label: 'Tools', items: [{ label: 'Style intelligence', pill: 'New' }, { label: 'Wardrobe audit' }, { label: 'Documents' }] },
  { label: 'Founder / Admin', items: [{ label: 'Team reports' }, { label: 'Growth' }, { label: 'Finance' }] },
]

export const activities = [
  { id: 'activity-nyambura-note', clientId: 'nyambura', type: 'note', title: 'Private note added', summary: '“Courtroom presence should feel effortless…”', time: '12 min ago', date: '30 Nov 2026', owner: 'Wambui Njoroge', outcome: 'Style direction recorded' },
  { id: 'activity-baraka-message', clientId: 'baraka', type: 'message', title: 'WhatsApp received', summary: 'Replied about the accountability call.', time: '1 hr ago', date: '30 Nov 2026', owner: 'Akinyi Odhiambo', outcome: 'Awaiting next step' },
  { id: 'activity-zawadi-project', clientId: 'zawadi', type: 'project', title: 'Project milestone completed', summary: 'Ruracio fitting brief approved.', time: '3 hrs ago', date: '30 Nov 2026', owner: 'Wambui Njoroge', outcome: 'Milestone completed' },
  { id: 'activity-tendai-consultation', clientId: 'tendai', type: 'calendar', title: 'Consultation scheduled', summary: '31 Oct 2026 at 10:30 AM.', time: 'Yesterday', date: '29 Nov 2026', owner: 'Kevin Mutua', outcome: 'Consultation booked' },
]

export const sampleInteractionsByClient = activities.reduce<Record<string, typeof activities>>((byClient, activity) => {
  byClient[activity.clientId] = [...(byClient[activity.clientId] ?? []), activity]
  return byClient
}, {})

export type StyleMilestone = { id: string; clientId: string; date: string; title: string; before: string; after: string; photos: { id: string; name: string; src: string; consent: boolean }[] }

export const sampleMilestones: StyleMilestone[] = [
  { id: 'kato-style-dna', clientId: 'kato', date: 'Oct 26, 2026', title: 'Style DNA found', before: 'Unclear on what feels like him.', after: 'Defined an essentialist, travel-ready direction.', photos: [] },
  { id: 'kato-outfit-formulas', clientId: 'kato', date: 'Nov 2, 2026', title: 'Five outfit formulas', before: 'Getting dressed depended on one-off choices.', after: 'Five repeatable outfit formulas mapped to his week.', photos: [] },
  { id: 'kato-first-week', clientId: 'kato', date: 'Nov 9, 2026', title: 'First week wearing four formulas', before: 'New formulas were still untested.', after: 'Wore four formulas through his first full week.', photos: [] },
  { id: 'kato-day-7', clientId: 'kato', date: 'Nov 16, 2026', title: '7-day check-in', before: 'Early feedback was still outstanding.', after: 'Reviewed comfort, repeatability, and small adjustments.', photos: [] },
  { id: 'kato-day-30', clientId: 'kato', date: 'Dec 14, 2026', title: '30-day check-in', before: 'Longer-term confidence had not been reviewed.', after: 'Confirmed a more confident, consistent wardrobe rhythm.', photos: [] },
]

export const clientSpecialDates = [
  { clientId: 'kato', month: 12, day: 22, kind: 'Birthday' },
  { clientId: 'kato', month: 12, day: 18, kind: 'AOS anniversary' },
]

export const pipeline = [
  { stage: 'Inquiry', items: [{ name: 'Tendai Kariuki', detail: 'Initial Style Consultation · Organic (Instagram)', value: 'KES 2,000', owner: 'Kevin Mutua' }] },
  { stage: 'Consultation booked', items: [{ name: 'Imani Njeri', detail: 'Your Presence, Elevated · Credit ends in 7 days', value: 'KES 47,500', owner: 'Akinyi Odhiambo' }] },
  { stage: 'Recommendation sent', items: [{ name: 'Nyambura Muthoni', detail: 'Style Identity Experience · Blueprint draft', value: 'KES 78,500', owner: 'Wambui Njoroge' }, { name: 'Baraka Mwangi', detail: 'Your Presence, Elevated · Review', value: 'KES 47,500', owner: 'Akinyi Odhiambo' }] },
  { stage: 'Won', items: [{ name: 'Zawadi Wekesa', detail: 'Bespoke ruracio styling · Second fitting', value: 'KES 12,000', owner: 'Wambui Njoroge' }, { name: 'Kato Ochieng', detail: 'Style Discovery Experience · Delivered', value: 'KES 21,500', owner: 'Akinyi Odhiambo' }] },
  { stage: 'Lost', items: [] },
]

export const projects = [
  ['Nyambura Muthoni', 'The Signature Transformation', '36%', '22 Nov 2026', 'Wambui Njoroge', 'KES 125,000', 'Private'],
  ['Nyambura Muthoni', 'The Style Identity Experience', '70%', '31 Oct 2026', 'Wambui Njoroge', 'KES 78,500', 'On track'],
  ['Baraka Mwangi', 'Your Presence, Elevated', '45%', '07 Nov 2026', 'Akinyi Odhiambo', 'KES 47,500', 'Review'],
  ['Zawadi Wekesa', 'Bespoke ruracio styling', '64%', '05 Nov 2026', 'Wambui Njoroge', 'KES 12,000', 'Private'],
  ['Kato Ochieng', 'Style Discovery Experience', '100%', '14 Oct 2026', 'Akinyi Odhiambo', 'KES 21,500', 'Delivered'],
  ['Aisha Noor', 'Wardrobe Audit: Full Audit', '100%', '12 Aug 2026', 'Wambui Njoroge', 'KES 38,000', 'Delivered'],
]

export const followups = [
  ['Approve Style Blueprint draft', 'Nyambura Muthoni', 'Today', 'WhatsApp', 'High', 'Wambui Njoroge'],
  ['Book accountability call', 'Baraka Mwangi', 'Today', 'Call', 'High', 'Akinyi Odhiambo'],
  ['Second fitting with tailor', 'Zawadi Wekesa', 'Tomorrow', 'Fitting', 'Medium', 'Wambui Njoroge'],
  ['Follow up on recommendation', 'Imani Njeri', 'Tomorrow', 'Email', 'Medium', 'Akinyi Odhiambo'],
  ['30-day aftercare check-in', 'Kato Ochieng', '03 Nov 2026', 'WhatsApp', 'Low', 'Akinyi Odhiambo'],
  ['Review intake questionnaire', 'Tendai Kariuki', 'Today', 'Consultation', 'High', 'Kevin Mutua'],
]

export const documents = [
  ['Restricted record', 'Service agreement', 'Client Service Agreement', 'Today', 'Daniel Omondi', 'Ready'],
  ['Restricted record', 'Consent to store profile information', 'Consent Record', 'Today', 'Daniel Omondi', 'Ready'],
  ['Nyambura Muthoni', 'Style Blueprint draft', 'Style Report', 'Today', 'Wambui Njoroge', 'Ready'],
  ['Baraka Mwangi', 'Accountability call notes', 'Project review', 'Yesterday', 'Akinyi Odhiambo', 'Client review'],
  ['Zawadi Wekesa', 'Ruracio tailor briefing', 'Wardrobe Report', 'Yesterday', 'Wambui Njoroge', 'Draft'],
  ['Kato Ochieng', 'Style Discovery invoice', 'Invoice · M-Pesa', '14 Oct 2026', 'Akinyi Odhiambo', 'Sent'],
  ['Aisha Noor', 'Full wardrobe audit', 'Wardrobe Report', '12 Aug 2026', 'Wambui Njoroge', 'Archived'],
]

export const wardrobeByClient = {
  nyambura: [
    { id: 'wk1', name: 'Navy wool skirt suit', brand: 'Local tailor', category: 'Suit', condition: 'Excellent', decision: 'Keep', alignment: 'Aligned', source: 'Existing', notes: 'Strong courtroom foundation.', photos: [] },
    { id: 'wk2', name: 'Ivory silk blouse', brand: 'Kenyan designer', category: 'Top', condition: 'Good', decision: 'Keep', alignment: 'Aligned', source: 'Existing', notes: 'Softens the tailoring.', photos: [] },
    { id: 'wk3', name: 'Structured tan tote', brand: 'Leather studio', category: 'Bag', condition: 'Good', decision: 'Style', alignment: 'Aligned', source: 'Existing', notes: 'Use with the navy suit.', photos: [] },
    { id: 'wk4', name: 'Black leather slingbacks', brand: 'LK Bennett', category: 'Shoes', condition: 'Good', decision: 'Keep', alignment: 'Aligned', source: 'Purchased on list', notes: 'Comfortable for full workdays.', photos: [] },
    { id: 'wk5', name: 'Printed silk scarf', brand: 'A Kenyan atelier', category: 'Accessory', condition: 'Good', decision: 'Style', alignment: 'Neutral', source: 'Gift', notes: 'Introduces colour without competing.', photos: [] },
    { id: 'wk6', name: 'Forest green wrap dress', brand: 'KikoRomeo', category: 'Dress', condition: 'Excellent', decision: 'Keep', alignment: 'Aligned', source: 'Purchased off list', notes: 'Works for client dinners and events.', photos: [] },
    { id: 'wk7', name: 'Stone-colour trench', brand: 'Massimo Dutti', category: 'Outerwear', condition: 'Good', decision: 'Tailor', alignment: 'Neutral', source: 'Existing', notes: 'Shorten sleeves for cleaner proportions.', photos: [] },
    { id: 'wk8', name: 'Slim leather belt', brand: 'Local maker', category: 'Accessory', condition: 'Good', decision: 'Keep', alignment: 'Aligned', source: 'Existing', notes: 'Useful with dresses and tailoring.', photos: [] },
    { id: 'wk9', name: 'Sequin evening top', brand: 'Zara', category: 'Top', condition: 'Good', decision: 'Donate', alignment: 'Off-direction', source: 'Existing', notes: 'Does not support the modern heritage direction.', photos: [] },
    { id: 'wk10', name: 'Worn metallic heels', brand: 'Aldo', category: 'Shoes', condition: 'Needs repair', decision: 'Archive', alignment: 'Off-direction', source: 'Existing', notes: 'Retire from the active wardrobe.', photos: [] },
  ],
  aisha: [
    { id: 'dk1', name: 'Camel blazer', brand: 'Kenyan designer', category: 'Outerwear', condition: 'Good', decision: 'Tailor', alignment: 'Neutral', source: 'Existing', notes: 'Adjust sleeve length.', photos: [] },
    { id: 'dk2', name: 'Charcoal two-piece suit', brand: 'Bespoke', category: 'Suit', condition: 'Excellent', decision: 'Keep', alignment: 'Aligned', source: 'Existing', notes: 'Reliable travel anchor.', photos: [] },
    { id: 'dk3', name: 'White Oxford shirts', brand: 'Various', category: 'Top', condition: 'Mixed', decision: 'Donate', alignment: 'Off-direction', source: 'Existing', notes: 'Replace worn collars.', photos: [] },
    { id: 'dk4', name: 'Linen wide-leg trousers', brand: 'Mango', category: 'Bottom', condition: 'Good', decision: 'Keep', alignment: 'Neutral', source: 'Purchased on list', notes: 'Useful in warm-weather work outfits.', photos: [] },
    { id: 'dk5', name: 'Coral occasion dress', brand: 'Local designer', category: 'Dress', condition: 'Good', decision: 'Style', alignment: 'Off-direction', source: 'Gift', notes: 'Needs a more intentional styling plan.', photos: [] },
    { id: 'dk6', name: 'Tan leather sandals', brand: 'A Kenyan maker', category: 'Shoes', condition: 'Good', decision: 'Keep', alignment: 'Neutral', source: 'Purchased off list', notes: 'Coastal staple.', photos: [] },
    { id: 'dk7', name: 'Beaded clutch', brand: 'Kiondo House', category: 'Bag', condition: 'Excellent', decision: 'Keep', alignment: 'Aligned', source: 'Gift', notes: 'Strong event piece.', photos: [] },
    { id: 'dk8', name: 'Synthetic statement wig', brand: 'Various', category: 'Wig', condition: 'Needs repair', decision: 'Resell', alignment: 'Off-direction', source: 'Existing', notes: 'Replace with a lower-maintenance option.', photos: [] },
  ],
}

export const wardrobeProfilesByClient = {
  nyambura: { alignment: 88, readiness: 84, gapClosure: 75, purchaseDiscipline: 92, direction: 'Towards goal' },
  aisha: { alignment: 58, readiness: 63, gapClosure: 50, purchaseDiscipline: 45, direction: 'Straying' },
} as const

export const wardrobeGapsByClient = {
  nyambura: [
    { id: 'gap-wk-capsule', description: 'A versatile travel capsule layer', category: 'Outerwear', budget: 18000, priority: 'High', filledBy: 'wk7' },
    { id: 'gap-wk-evening', description: 'Polished evening shoe', category: 'Shoes', budget: 12000, priority: 'Medium', filledBy: 'wk4' },
    { id: 'gap-wk-knit', description: 'Fine-gauge knit for layering', category: 'Top', budget: 9500, priority: 'Medium', filledBy: null },
    { id: 'gap-wk-workbag', description: 'Structured work bag with laptop space', category: 'Bag', budget: 22000, priority: 'Low', filledBy: null },
  ],
  aisha: [],
}

export const looksByClient = {
  nyambura: [
    { id: 'look-wk-boardroom', name: 'Boardroom, at ease', occasion: 'Board meeting', notes: 'Keep the scarf as a small accent.', itemIds: ['wk1', 'wk2', 'wk3'], photo: '', outfitFormula: true },
    { id: 'look-wk-client', name: 'Client dinner', occasion: 'Dinner', notes: 'Swap to the wrap dress for a softer silhouette.', itemIds: ['wk6', 'wk8', 'wk4'], photo: '', outfitFormula: true },
    { id: 'look-wk-travel', name: 'Travel-ready edit', occasion: 'Travel', notes: 'Comfortable layers for a long day.', itemIds: ['wk7', 'wk2', 'wk4'], photo: '', outfitFormula: false },
  ],
  aisha: [],
}


export const serviceCatalog = [
  { name: 'Initial Style Consultation', price: 2000 },
  { name: 'Style Discovery Experience', price: 21500 },
  { name: 'Your Presence, Elevated', price: 47500 },
  { name: 'The Style Identity Experience', price: 78500 },
  { name: 'The Signature Transformation', price: 125000 },
  { name: 'The Style Consultation', price: 12500 },
  { name: 'Wardrobe Audit Essential Edit', price: 22000 },
  { name: 'Wardrobe Audit Full Audit', price: 38000 },
  { name: 'Personal Shopping half day', price: 18000 },
  { name: 'Personal Shopping full day', price: 30000 },
  { name: 'Bespoke Styling', price: 12000 },
] as const

export const serviceNames = serviceCatalog.map(({ name }) => name)
export type ServiceStatus = 'Booked' | 'In progress' | 'Delivered'
export type ServicePurchase = { clientName: string; service: string; date: string; price: number; status: ServiceStatus }

export const servicePurchases: ServicePurchase[] = [
  { clientName: 'Nyambura Muthoni', service: 'Initial Style Consultation', date: '12 Sep 2026', price: 2000, status: 'Delivered' },
  { clientName: 'Nyambura Muthoni', service: 'The Style Identity Experience', date: '25 Oct 2026', price: 78500, status: 'In progress' },
  { clientName: 'Nyambura Muthoni', service: 'Personal Shopping full day', date: '30 Nov 2026', price: 30000, status: 'Booked' },
  { clientName: 'Baraka Mwangi', service: 'Initial Style Consultation', date: '02 Oct 2026', price: 2000, status: 'Delivered' },
  { clientName: 'Baraka Mwangi', service: 'Your Presence, Elevated', date: '28 Oct 2026', price: 47500, status: 'In progress' },
  { clientName: 'Zawadi Wekesa', service: 'Initial Style Consultation', date: '18 Sep 2026', price: 2000, status: 'Delivered' },
  { clientName: 'Zawadi Wekesa', service: 'Bespoke Styling', date: '05 Nov 2026', price: 12000, status: 'In progress' },
  { clientName: 'Zawadi Wekesa', service: 'Wardrobe Audit Essential Edit', date: '20 Nov 2026', price: 22000, status: 'Booked' },
  { clientName: 'Imani Njeri', service: 'Initial Style Consultation', date: '26 Nov 2026', price: 2000, status: 'Delivered' },
  { clientName: 'Kato Ochieng', service: 'Initial Style Consultation', date: '21 Sep 2026', price: 2000, status: 'Delivered' },
  { clientName: 'Kato Ochieng', service: 'Style Discovery Experience', date: '14 Oct 2026', price: 21500, status: 'Delivered' },
  { clientName: 'Aisha Noor', service: 'Initial Style Consultation', date: '03 Jul 2026', price: 2000, status: 'Delivered' },
  { clientName: 'Aisha Noor', service: 'Wardrobe Audit Full Audit', date: '12 Aug 2026', price: 38000, status: 'Delivered' },
  { clientName: 'Aisha Noor', service: 'Personal Shopping half day', date: '22 Sep 2026', price: 18000, status: 'Delivered' },
  { clientName: 'Tendai Kariuki', service: 'Initial Style Consultation', date: '31 Oct 2026', price: 2000, status: 'Booked' },
  { clientName: 'Tendai Kariuki', service: 'The Style Consultation', date: '30 Nov 2026', price: 12500, status: 'Booked' },
]

export const payments = servicePurchases.map(({ clientName, service, date, price, status }) => [
  clientName,
  `${service} · ${status}`,
  `KES ${price.toLocaleString('en-KE')}`,
  date,
  'M-Pesa',
] as [string, string, string, string, string])

export const getClientLifetimeValue = (clientName: string) => payments
  .filter(([name]) => name === clientName)
  .reduce((total, [, , amount]) => total + Number(amount.replace(/[^0-9]/g, '')), 0)

export const samplePaymentsTotal = servicePurchases.reduce((total, purchase) => total + purchase.price, 0)
