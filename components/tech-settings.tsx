'use client'

import { useSavedState } from '@/lib/use-saved-state'

const NOT_MAPPED = 'Not mapped'
const workspaceFields = ['Client name', 'Email address', 'Phone number', 'Style profile', 'Consent record', 'Location', 'Occupation', NOT_MAPPED]
const defaultMappings: Record<string, string> = {
  'Full name': 'Client name',
  'Email address': 'Email address',
  'Phone number': 'Phone number',
  'Style goals': 'Style profile',
  'Consent to store profile information': 'Consent record',
}

export function TechSettings({ team, invites, onToast }: { team: { name: string; role: string; access: string }[]; invites: Record<string, string>[]; onToast: (message: string) => void }) {
  const [mappings, setMappings] = useSavedState('aos:field-mappings', defaultMappings)
  const change = (field: string, target: string) => {
    setMappings((current) => ({ ...current, [field]: target }))
    onToast(target === NOT_MAPPED ? `${field} is no longer mapped` : `${field} now fills ${target}`)
  }
  return <>
    <div className="page-intro"><div><p className="eyebrow">Tech workspace</p><h1>Settings</h1><p className="intro-copy">Check who can see what, and manage form field mappings.</p></div></div>
    <div className="panel">
      <div className="section-heading"><div><p className="eyebrow">Access setup</p><h2>Users &amp; roles</h2></div></div>
      <div className="data-table">
        <div className="table-row table-head">{['Team member', 'Role', 'Access area'].map((header) => <span key={header}>{header}</span>)}</div>
        {team.map((member) => <div className="table-row" key={member.role}><span><b>{member.name}</b></span><span>{member.role}</span><span>{member.access}</span></div>)}
        {invites.map((invite, index) => <div className="table-row" key={`${invite.email}-${index}`}><span><b>{invite.name}</b><small>{invite.email}</small></span><span>{invite.role}</span><span>Invited, not joined yet</span></div>)}
      </div>
    </div>
    <div className="panel">
      <div className="section-heading"><div><p className="eyebrow">Intake configuration</p><h2>Form field mappings</h2></div><button type="button" className="text-button" onClick={() => { setMappings(defaultMappings); onToast('Mappings reset') }}>Reset to default</button></div>
      <div className="data-table">
        <div className="table-row table-head">{['Form field', 'Workspace field', 'Status'].map((header) => <span key={header}>{header}</span>)}</div>
        {Object.keys(defaultMappings).map((field) => {
          const target = mappings[field] ?? NOT_MAPPED
          return <div className="table-row" key={field}>
            <span>{field}</span>
            <span><select className="filter-button" aria-label={`Workspace field for ${field}`} value={target} onChange={(event) => change(field, event.target.value)}>{workspaceFields.map((option) => <option key={option}>{option}</option>)}</select></span>
            <span><span className={`status status-${target === NOT_MAPPED ? 'clay' : 'sage'}`}>{target === NOT_MAPPED ? NOT_MAPPED : 'Mapped'}</span></span>
          </div>
        })}
      </div>
    </div>
  </>
}
