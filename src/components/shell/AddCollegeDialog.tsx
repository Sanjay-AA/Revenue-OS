import { AlertTriangle, Building2 } from 'lucide-react'
import React, { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { GlassSelect } from '@/components/ui/glass-select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import type { CampusPlanId, CollegeTier, CollegeType } from '@/types/app'

const TIERS: CollegeTier[] = ['Tier 1', 'Tier 2', 'Tier 3']
const TYPES: CollegeType[] = [
  'University',
  'Engineering',
  'Autonomous',
  'Arts & Science',
  'Management',
  'SaaS',
  'FinTech',
  'E-Commerce',
  'Healthcare',
  'EdTech',
]

export function AddCollegeDialog() {
  const {
    addCollegeOpen,
    setAddCollegeOpen,
    activeWorkspace,
    workspaceLabels,
    plans,
    defaultPlan,
    reps,
    leads,
    addLead,
    showToast,
  } = useApp()

  const [college, setCollege] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [tier, setTier] = useState<CollegeTier>('Tier 1')
  const [type, setType] = useState<CollegeType>('University')
  const [contactName, setContactName] = useState('')
  const [contactRole, setContactRole] = useState('Training & Placement Officer')
  const [contactEmail, setContactEmail] = useState('')
  const [maskedPhone, setMaskedPhone] = useState('+91 98••• ••104')
  const [plan, setPlan] = useState<CampusPlanId>(defaultPlan.id)
  const [partner, setPartner] = useState('Direct Campus')
  const [rep, setRep] = useState(reps[0]?.name ?? '')
  const [nextCallback, setNextCallback] = useState('2026-12-27')

  const duplicateMatch = useMemo(() => {
    const query = college.trim().toLowerCase()
    if (query.length < 3) return null
    return (
      leads.find((l) => {
        const name = l.college.toLowerCase()
        return name === query || name.includes(query) || query.includes(name)
      }) ?? null
    )
  }, [college, leads])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!college.trim()) return

    const created = addLead({
      college: college.trim(),
      city: city.trim() || 'Bengaluru',
      state: state.trim() || 'Karnataka',
      tier,
      type,
      contactName: contactName.trim() || 'Primary Contact',
      contactRole: contactRole.trim() || 'Stakeholder',
      contactEmail: contactEmail.trim() || 'contact@institution.in',
      maskedPhone: maskedPhone.trim() || '+91 98••• ••104',
      plan,
      partner: partner.trim() || 'Direct',
      stage: 1,
      rep: rep || reps[0]?.name || 'Sanjay Kumar',
      nextCallback: nextCallback || '2026-12-27',
    })

    showToast({
      title: `Added · ${created.college}`,
      description: `Assigned to ${created.rep} in Stage 1 Start.`,
    })
    setCollege('')
    setCity('')
    setState('')
    setContactName('')
    setContactEmail('')
    setAddCollegeOpen(false)
  }

  return (
    <Dialog open={addCollegeOpen} onOpenChange={setAddCollegeOpen}>
      <DialogContent className="max-w-lg rounded-[20px] border-border bg-card">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[16px] font-semibold text-foreground">
            <Building2 size={18} strokeWidth={1.5} className="text-primary" />
            {workspaceLabels.addEntityLabel}
          </DialogTitle>
          <DialogDescription className="text-[12px] text-muted-foreground">
            Add a new {workspaceLabels.entitySingular.toLowerCase()} to{' '}
            <span className="font-medium text-foreground">{activeWorkspace.name}</span>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3 pt-1">
          <label className="block space-y-1 text-xs font-medium text-foreground">
            <span>
              {workspaceLabels.entitySingular} name <span className="text-destructive">*</span>
            </span>
            <input
              type="text"
              required
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder={`e.g. ${
                activeWorkspace.id === 'aivi-campus-os'
                  ? 'VIT Vellore'
                  : 'FinPulse Technologies'
              }`}
              className="h-9 w-full rounded-[10px] border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </label>

          {duplicateMatch && (
            <div className="flex items-start gap-2 rounded-[10px] border border-amber-200 bg-amber-50 p-2.5 text-[12px] text-amber-900">
              <AlertTriangle size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold">Possible duplicate detected</p>
                <p className="text-amber-800">
                  &ldquo;{duplicateMatch.college}&rdquo; ({duplicateMatch.city},{' '}
                  {duplicateMatch.state}) already exists in {activeWorkspace.name}.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>City</span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Chennai"
                className="h-9 w-full rounded-[10px] border border-input bg-background px-3 text-sm"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>State</span>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="e.g. Tamil Nadu"
                className="h-9 w-full rounded-[10px] border border-input bg-background px-3 text-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>Tier</span>
              <GlassSelect
                value={tier}
                onValueChange={(v) => setTier(v as CollegeTier)}
                className="w-full"
                options={TIERS.map((t) => ({ value: t, label: t }))}
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>Type</span>
              <GlassSelect
                value={type}
                onValueChange={(v) => setType(v as CollegeType)}
                className="w-full"
                options={TYPES.map((t) => ({ value: t, label: t }))}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>Primary Contact</span>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Full name"
                className="h-9 w-full rounded-[10px] border border-input bg-background px-3 text-sm"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>Phone (masked)</span>
              <input
                type="text"
                value={maskedPhone}
                onChange={(e) => setMaskedPhone(e.target.value)}
                className="h-9 w-full rounded-[10px] border border-input bg-background px-3 text-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>{workspaceLabels.planLabel}</span>
              <GlassSelect
                value={plan}
                onValueChange={(v) => setPlan(v as CampusPlanId)}
                className="w-full"
                options={plans.map((p) => ({
                  value: p.id,
                  label: `${p.name} (${formatINR(p.priceInr)})`,
                }))}
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>{workspaceLabels.repLabel}</span>
              <GlassSelect
                value={rep}
                onValueChange={setRep}
                className="w-full"
                options={reps.map((r) => ({ value: r.name, label: r.name }))}
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>Next callback</span>
              <input
                type="date"
                value={nextCallback}
                onChange={(e) => setNextCallback(e.target.value)}
                className="h-9 w-full rounded-[10px] border border-input bg-background px-2 text-xs"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>Contact Role</span>
              <input
                type="text"
                value={contactRole}
                onChange={(e) => setContactRole(e.target.value)}
                className="h-9 w-full rounded-[10px] border border-input bg-background px-3 text-sm"
              />
            </label>
            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>{workspaceLabels.partnerLabel}</span>
              <input
                type="text"
                value={partner}
                onChange={(e) => setPartner(e.target.value)}
                className="h-9 w-full rounded-[10px] border border-input bg-background px-3 text-sm"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddCollegeOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {duplicateMatch ? 'Add Anyway' : workspaceLabels.addEntityLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
