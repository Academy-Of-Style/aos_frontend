/**
 * Which role is this browser looking at? Preview only: the backend session replaces this file.
 *
 * Order: a test link (/test/stylist) locks its tab to one role, then the `?as=` link,
 * then the role chosen on Request access by whoever signed in, then the founder view.
 */

import { SESSION_KEY } from './sign-in-gate'
import { findAccount, ROLE_OPTIONS, type TeamRole } from './team-accounts'

const TESTER_KEY = 'aos-tester-role'

const isRole = (value: unknown): value is TeamRole => ROLE_OPTIONS.some((role) => role.value === value)

/** Set by the test pages. Kept per tab, so other tabs keep the normal workspace. */
export function setTesterRole(role: TeamRole) {
  try { window.sessionStorage.setItem(TESTER_KEY, role) } catch {}
}

export function clearTesterRole() {
  try { window.sessionStorage.removeItem(TESTER_KEY) } catch {}
}

export function testerRole(): TeamRole | null {
  try {
    const saved = window.sessionStorage.getItem(TESTER_KEY)
    return isRole(saved) ? saved : null
  } catch {
    return null
  }
}

function signedInRole(): TeamRole | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY) ?? window.sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const { email } = JSON.parse(raw) as { email?: string }
    const role = email ? findAccount(email)?.role : null
    return isRole(role) ? role : null
  } catch {
    return null
  }
}

export function resolveRole(requested?: string | null): TeamRole {
  return testerRole() ?? (isRole(requested) ? requested : null) ?? signedInRole() ?? 'founder_admin'
}
