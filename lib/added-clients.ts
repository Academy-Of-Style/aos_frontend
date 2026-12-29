import type { SampleClient } from './sample-data'

/** Clients added in the workspace. Saved by app/page.tsx (useSessionState 'clients'). */
export const ADDED_CLIENTS_KEY = 'aos:clients'

/** Turns the short "Add client" form into the full record that the client page shows. */
export function toClientRecord(values: Record<string, string>): SampleClient {
  const waiting = 'No contact logged yet.'
  return {
    id: values.id,
    name: values.name,
    initials: values.initials || '?',
    role: values.role || 'Role not added',
    location: values.location || 'Location not added',
    health: 'New',
    healthScore: 0,
    connection: 0,
    momentum: 0,
    coverage: 0,
    healthReasons: { connection: waiting, momentum: waiting, coverage: waiting },
    lastContact: 'Just added',
    tone: 'sand',
    segment: 'New',
    stylist: values.owner,
    tags: [],
    note: 'New client. Add their style profile to get started.',
    nextAction: 'Intro call',
  }
}

export function readAddedClients(): SampleClient[] {
  try {
    const saved = JSON.parse(window.localStorage.getItem(ADDED_CLIENTS_KEY) ?? '[]') as Record<string, string>[]
    return saved.filter((client) => client.id && client.name).map(toClientRecord)
  } catch {
    return []
  }
}
