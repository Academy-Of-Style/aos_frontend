/**
 * Team accounts for the preview (no backend yet). Saved in this browser only.
 * Passwords are never stored, not even here: the preview accepts any password.
 * Replace with the real API when the backend exists.
 */

export type TeamRole = 'founder_admin' | 'operations' | 'stylist' | 'legal' | 'tech'

export const ROLE_OPTIONS: { value: TeamRole; label: string }[] = [
  { value: 'stylist', label: 'Stylist' },
  { value: 'operations', label: 'Administration & Operations' },
  { value: 'legal', label: 'Legal' },
  { value: 'tech', label: 'Tech' },
  { value: 'founder_admin', label: 'Founder' },
]

export const roleLabel = (role: TeamRole) => ROLE_OPTIONS.find((r) => r.value === role)?.label ?? 'Team member'

export type TeamAccount = {
  firstName: string
  lastName: string
  email: string
  phone: string
  role: TeamRole
  createdAt: string
}

const KEY = 'aos-team-accounts'

function readAll(): TeamAccount[] {
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as TeamAccount[]) : []
  } catch {
    return []
  }
}

export function saveAccount(account: Omit<TeamAccount, 'createdAt'>) {
  const email = account.email.trim().toLowerCase()
  const rest = readAll().filter((a) => a.email !== email)
  const next: TeamAccount = { ...account, email, createdAt: new Date().toISOString() }
  try {
    window.localStorage.setItem(KEY, JSON.stringify([...rest, next]))
  } catch {
    // storage unavailable: the flow still continues
  }
  return next
}

export function findAccount(email: string) {
  const e = email.trim().toLowerCase()
  return readAll().find((a) => a.email === e) ?? null
}
