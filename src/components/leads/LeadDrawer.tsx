import {
  Activity,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
  Plus,
  User,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LastCallCard } from '@/components/calls/LastCallCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { GlassSelect } from '@/components/ui/glass-select'
import { StageGuideTooltip } from '@/components/ux/UxHelpers'
import { useApp } from '@/context/AppContext'
import { formatDuration, formatINR } from '@/lib/format'
import { drawerBackdropVariants, drawerPanelVariants } from '@/lib/motion'
import { getLeadDaysInStage } from '@/lib/uxAnalytics'
import { cn } from '@/lib/utils'
import type { CampusPlanId, CollegeTier, Lead, StageId } from '@/types/app'

interface LeadDrawerProps {
  lead: Lead | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onLogCall: (lead: Lead) => void
  initialEditing?: boolean
}

type DrawerTabId = 'overview' | 'contacts' | 'call-history' | 'activity'

const TIERS: CollegeTier[] = ['Tier 1', 'Tier 2', 'Tier 3']

export function LeadDrawer({
  lead,
  open,
  onOpenChange,
  onLogCall,
  initialEditing = false,
}: LeadDrawerProps) {
  const {
    callLogs,
    stages,
    plans,
    reps,
    getStage,
    getPlan,
    updateLead,
    showToast,
    workspaceLabels,
  } = useApp()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState<DrawerTabId>('overview')
  const [editStage, setEditStage] = useState<StageId>(1)
  const [editPlan, setEditPlan] = useState<CampusPlanId>('pro-flagship')
  const [editPartner, setEditPartner] = useState('')
  const [editRep, setEditRep] = useState('')
  const [editTier, setEditTier] = useState<CollegeTier>('Tier 1')
  const [editNextCallback, setEditNextCallback] = useState('')
  const [editCity, setEditCity] = useState('')
  const [editState, setEditState] = useState('')

  // Add contact inline state
  const [addingContact, setAddingContact] = useState(false)
  const [newContactName, setNewContactName] = useState('')
  const [newContactRole, setNewContactRole] = useState('')
  const [newContactEmail, setNewContactEmail] = useState('')
  const [newContactPhone, setNewContactPhone] = useState('')

  const [syncedKey, setSyncedKey] = useState<string | null>(null)

  const drawerRef = useRef<HTMLElement | null>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const wasOpenRef = useRef(false)

  const syncKey = open && lead ? `${lead.id}:${String(initialEditing)}` : null
  if (syncKey && syncedKey !== syncKey && lead) {
    setSyncedKey(syncKey)
    setActiveTab('overview')
    setEditStage(lead.stage)
    setEditPlan(lead.plan)
    setEditPartner(lead.partner)
    setEditRep(lead.rep)
    setEditTier(lead.tier)
    setEditNextCallback(lead.nextCallback)
    setEditCity(lead.city)
    setEditState(lead.state)
    setAddingContact(false)
  }
  if (!open && syncedKey !== null) {
    setSyncedKey(null)
  }

  // Capture opener focus and restore on close
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      wasOpenRef.current = true
      window.requestAnimationFrame(() => {
        drawerRef.current?.focus()
      })
    } else if (!open && wasOpenRef.current) {
      wasOpenRef.current = false
      const opener = previousFocusRef.current
      previousFocusRef.current = null
      if (opener && opener.isConnected) {
        window.requestAnimationFrame(() => opener.focus())
      }
    }
  }, [open])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onOpenChange(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onOpenChange])

  const leadCalls = useMemo(() => {
    if (!lead) return []
    return callLogs
      .filter((log) => log.leadId === lead.id)
      .sort((a, b) => (a.dateTime < b.dateTime ? 1 : -1))
  }, [callLogs, lead])

  const lastCall = leadCalls[0] ?? null

  const activityItems = useMemo(() => {
    if (!lead) return []
    const items: Array<{ id: string; title: string; detail: string; time: string }> =
      leadCalls.map((c) => ({
        id: `act_call_${c.id}`,
        title: `Call logged (${c.outcome})`,
        detail: `${c.rep} spoke with ${c.contact} · ${c.decision}`,
        time: new Date(c.dateTime).toLocaleString('en-IN', {
          day: 'numeric',
          month: 'short',
          hour: 'numeric',
          minute: '2-digit',
        }),
      }))

    items.push({
      id: `act_stage_${lead.id}`,
      title: `Current stage: ${getStage(lead.stage).label}`,
      detail: `Assigned to ${lead.rep} · Next callback ${lead.nextCallback}`,
      time: 'Current',
    })

    return items
  }, [lead, leadCalls, getStage])

  const handleSaveOverview = (e: React.FormEvent) => {
    e.preventDefault()
    if (!lead) return

    updateLead(lead.id, {
      stage: editStage,
      plan: editPlan,
      partner: editPartner.trim() || lead.partner,
      rep: editRep,
      tier: editTier,
      nextCallback: editNextCallback || lead.nextCallback,
      city: editCity.trim() || lead.city,
      state: editState.trim() || lead.state,
    })

    showToast({
      title: `Saved · ${lead.college}`,
      description: 'Details updated across all screens.',
    })
  }

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault()
    if (!lead || !newContactName.trim()) return

    const nextContact = {
      id: `${lead.id}_c_${Date.now()}`,
      name: newContactName.trim(),
      role: newContactRole.trim() || 'Stakeholder',
      email: newContactEmail.trim() || 'contact@institution.in',
      maskedPhone: newContactPhone.trim() || lead.maskedPhone,
      isPrimary: false,
    }

    updateLead(lead.id, {
      contacts: [...lead.contacts, nextContact],
    })
    setNewContactName('')
    setNewContactRole('')
    setNewContactEmail('')
    setNewContactPhone('')
    setAddingContact(false)
    showToast({
      title: 'Contact added',
      description: `${nextContact.name} added to ${lead.college}.`,
    })
  }

  const tabs: Array<{ id: DrawerTabId; label: string; count?: number }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'contacts', label: 'Contacts', count: lead?.contacts.length },
    { id: 'call-history', label: 'Call history', count: leadCalls.length },
    { id: 'activity', label: 'Activity', count: activityItems.length },
  ]

  return (
    <AnimatePresence>
      {open && lead && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            variants={drawerBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-[3px]"
          />

          <motion.aside
            ref={drawerRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={`${lead.college} details`}
            variants={drawerPanelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 flex h-full w-full max-w-[560px] flex-col border-l border-border bg-background shadow-2xl focus:outline-none"
          >
            {/* Top: college, stage, rep, Log call */}
            <div className="flex items-start justify-between gap-3 border-b border-border bg-card px-6 py-4">
              <div className="min-w-0 space-y-1.5">
                <h2 className="truncate text-[18px] font-bold text-foreground">
                  {lead.college}
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-[12px]">
                  <Badge variant="default">{getStage(lead.stage).label}</Badge>
                  <span className="inline-flex items-center gap-1 font-medium text-muted-foreground">
                    <User size={14} strokeWidth={1.5} />
                    {lead.rep}
                  </span>
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <MapPin size={14} strokeWidth={1.5} />
                    {lead.city}, {lead.state}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <Button size="sm" onClick={() => onLogCall(lead)}>
                  <PhoneCall size={14} strokeWidth={1.75} />
                  Log call
                </Button>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close drawer"
                  className="rounded-[10px] p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {/* 3-Line Deal Story */}
              <div className="rounded-[16px] border border-border bg-muted/35 p-4 space-y-2 text-[13px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Deal story
                  </span>
                  <div className="flex items-center gap-3">
                    <StageGuideTooltip
                      stageId={lead.stage}
                      stageLabel={getStage(lead.stage).label}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onOpenChange(false)
                        navigate(`/playbook?stage=${lead.stage}`)
                      }}
                      className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                    >
                      Playbook script →
                    </button>
                  </div>
                </div>
                <p className="text-foreground">
                  <span className="font-semibold">Where we are:</span>{' '}
                  {getStage(lead.stage).label} · {getLeadDaysInStage(lead, callLogs)}d in stage · Owned by {lead.rep}
                </p>
                <p className="text-foreground">
                  <span className="font-semibold">Last decision:</span>{' '}
                  {lastCall
                    ? `${lastCall.outcome} — ${lastCall.decision}`
                    : 'No calls logged yet'}
                </p>
                <p className="text-foreground">
                  <span className="font-semibold">Next step:</span>{' '}
                  {lastCall?.nextStep
                    ? `${lastCall.nextStep} (due ${lead.nextCallback})`
                    : `Callback scheduled for ${lead.nextCallback}`}
                </p>
              </div>

              {/* First Block: Reusable Last Call Card */}
              <LastCallCard
                call={lastCall}
                onViewAllCalls={() => setActiveTab('call-history')}
              />

              {/* Tabs Bar */}
              <div className="flex items-center gap-1 border-b border-border">
                {tabs.map((tab) => {
                  const active = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        'inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold transition-colors cursor-pointer -mb-px',
                        active
                          ? 'border-primary text-primary'
                          : 'border-transparent text-muted-foreground hover:text-foreground'
                      )}
                    >
                      <span>{tab.label}</span>
                      {tab.count !== undefined && (
                        <span
                          className={cn(
                            'rounded-full px-1.5 py-0 text-[10px]',
                            active
                              ? 'bg-secondary text-primary'
                              : 'bg-muted text-muted-foreground'
                          )}
                        >
                          {tab.count}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Tab 1: Overview (editable details) */}
              {activeTab === 'overview' && (
                <form
                  onSubmit={handleSaveOverview}
                  className="space-y-4 rounded-[12px] border border-border bg-card p-4 shadow-xs"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <label className="space-y-1 text-xs font-medium text-foreground">
                      <span>Stage</span>
                      <GlassSelect
                        value={String(editStage)}
                        onValueChange={(v) => setEditStage(Number(v) as StageId)}
                        className="w-full"
                        options={stages.map((s) => ({
                          value: String(s.id),
                          label: s.label,
                          dotColor: s.color,
                        }))}
                      />
                    </label>

                    <label className="space-y-1 text-xs font-medium text-foreground">
                      <span>{workspaceLabels.planLabel}</span>
                      <GlassSelect
                        value={editPlan}
                        onValueChange={(v) => setEditPlan(v as CampusPlanId)}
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
                        value={editRep}
                        onValueChange={setEditRep}
                        className="w-full"
                        options={reps.map((r) => ({ value: r.name, label: r.name }))}
                      />
                    </label>

                    <label className="space-y-1 text-xs font-medium text-foreground">
                      <span>Next callback</span>
                      <input
                        type="date"
                        value={editNextCallback}
                        onChange={(e) => setEditNextCallback(e.target.value)}
                        className="h-9 w-full rounded-[10px] border border-input bg-background px-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </label>

                    <label className="space-y-1 text-xs font-medium text-foreground">
                      <span>{workspaceLabels.partnerLabel}</span>
                      <input
                        type="text"
                        value={editPartner}
                        onChange={(e) => setEditPartner(e.target.value)}
                        className="h-9 w-full rounded-[10px] border border-input bg-background px-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </label>

                    <label className="space-y-1 text-xs font-medium text-foreground">
                      <span>Tier</span>
                      <GlassSelect
                        value={editTier}
                        onValueChange={(v) => setEditTier(v as CollegeTier)}
                        className="w-full"
                        options={TIERS.map((t) => ({ value: t, label: t }))}
                      />
                    </label>

                    <label className="space-y-1 text-xs font-medium text-foreground">
                      <span>City</span>
                      <input
                        type="text"
                        value={editCity}
                        onChange={(e) => setEditCity(e.target.value)}
                        className="h-9 w-full rounded-[10px] border border-input bg-background px-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </label>

                    <label className="space-y-1 text-xs font-medium text-foreground">
                      <span>State</span>
                      <input
                        type="text"
                        value={editState}
                        onChange={(e) => setEditState(e.target.value)}
                        className="h-9 w-full rounded-[10px] border border-input bg-background px-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      />
                    </label>
                  </div>

                  <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                    <span>
                      Current value:{' '}
                      <strong className="text-foreground">
                        {formatINR(getPlan(editPlan).priceInr)}
                      </strong>
                    </span>
                    <Button type="submit" size="sm">
                      <Check className="h-3.5 w-3.5" />
                      Save Changes
                    </Button>
                  </div>
                </form>
              )}

              {/* Tab 2: Contacts */}
              {activeTab === 'contacts' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase">
                      <Building2 className="h-3.5 w-3.5" />
                      Stakeholders ({lead.contacts.length})
                    </p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setAddingContact((prev) => !prev)}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add contact
                    </Button>
                  </div>

                  {addingContact && (
                    <form
                      onSubmit={handleAddContact}
                      className="space-y-2.5 rounded-[12px] border border-primary/30 bg-card p-3.5 text-xs shadow-xs"
                    >
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          placeholder="Full name *"
                          value={newContactName}
                          onChange={(e) => setNewContactName(e.target.value)}
                          className="h-8 rounded-[8px] border border-input bg-background px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Role (e.g. Dean)"
                          value={newContactRole}
                          onChange={(e) => setNewContactRole(e.target.value)}
                          className="h-8 rounded-[8px] border border-input bg-background px-2.5 text-xs"
                        />
                        <input
                          type="email"
                          placeholder="Email"
                          value={newContactEmail}
                          onChange={(e) => setNewContactEmail(e.target.value)}
                          className="h-8 rounded-[8px] border border-input bg-background px-2.5 text-xs"
                        />
                        <input
                          type="text"
                          placeholder="Phone"
                          value={newContactPhone}
                          onChange={(e) => setNewContactPhone(e.target.value)}
                          className="h-8 rounded-[8px] border border-input bg-background px-2.5 text-xs"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setAddingContact(false)}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" size="sm">
                          Save contact
                        </Button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2">
                    {lead.contacts.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-[12px] border border-border bg-card p-3.5 text-xs shadow-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-foreground">{c.name}</span>
                          <div className="flex items-center gap-1.5">
                            {c.isPrimary && (
                              <Badge variant="secondary" className="text-[10px]">
                                Primary
                              </Badge>
                            )}
                            <span className="text-muted-foreground">{c.role}</span>
                          </div>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {c.email}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {c.maskedPhone}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Call history (timeline with decisions) */}
              {activeTab === 'call-history' && (
                <div className="space-y-3">
                  {leadCalls.length === 0 ? (
                    <div className="rounded-[12px] border border-dashed border-border bg-card p-6 text-center text-xs text-muted-foreground">
                      No calls yet for {lead.college}.
                    </div>
                  ) : (
                    <div className="relative space-y-4 pl-5 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-border">
                      {leadCalls.map((log) => (
                        <div key={log.id} className="relative">
                          <span className="absolute -left-5 top-3 h-3.5 w-3.5 rounded-full border-2 border-primary bg-card" />
                          <div className="rounded-[12px] border border-border bg-card p-3.5 text-xs shadow-xs space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-foreground">
                                {log.rep} → {log.contact}
                              </span>
                              <Badge variant="outline" className="text-[10px]">
                                {log.outcome}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(log.dateTime).toLocaleString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  hour: 'numeric',
                                  minute: '2-digit',
                                })}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatDuration(log.durationSeconds)}
                              </span>
                            </div>
                            <p className="text-foreground">{log.discussion}</p>
                            <div className="rounded-[8px] bg-accent/50 p-2">
                              <p className="flex items-center gap-1 text-[10px] font-semibold text-primary uppercase">
                                <CheckCircle2 className="h-3 w-3" />
                                Decision
                              </p>
                              <p className="mt-0.5 font-medium text-foreground">
                                {log.decision}
                              </p>
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                              Next: <span className="text-foreground">{log.nextStep}</span> ·
                              Due {log.nextStepDueDate}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 4: Activity */}
              {activeTab === 'activity' && (
                <div className="space-y-2.5">
                  {activityItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-3 rounded-[12px] border border-border bg-card p-3.5 text-xs shadow-xs"
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-secondary text-primary">
                        <Activity className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-foreground">{item.title}</p>
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {item.time}
                          </span>
                        </div>
                        <p className="text-muted-foreground">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
