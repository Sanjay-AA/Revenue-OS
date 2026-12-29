import { ArrowRight, Calendar, Check, PhoneCall, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import React, { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { GlassSelect } from '@/components/ui/glass-select'
import { useApp } from '@/context/AppContext'
import { drawerBackdropVariants, drawerPanelVariants } from '@/lib/motion'
import { cn } from '@/lib/utils'
import type { CallOutcome, Lead, StageId } from '@/types/app'

interface LogCallSheetProps {
  lead: Lead | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onCallLogged: (leadId: string) => void
  onUndoCallLogged?: (leadId: string) => void
}

const OUTCOMES: CallOutcome[] = [
  'Connected',
  'No answer',
  'Call back',
  'Demo agreed',
  'Not interested',
]

function addDaysIso(baseDate: string, days: number): string {
  const d = new Date(`${baseDate}T00:00:00`)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

const TODAY_ISO = '2026-12-26'

function getSuggestedStage(outcome: CallOutcome, currentStage: StageId): StageId {
  switch (outcome) {
    case 'Demo agreed':
      return 5
    case 'Not interested':
      return 0
    case 'Call back':
      return currentStage < 2 ? 2 : currentStage
    case 'Connected':
      return (currentStage < 10 ? currentStage + 1 : 10) as StageId
    case 'No answer':
      return currentStage === 1 ? 2 : currentStage
  }
}

export function LogCallSheet({
  lead,
  open,
  onOpenChange,
  onCallLogged,
  onUndoCallLogged,
}: LogCallSheetProps) {
  const { stages, addCallLog, deleteCallLog, updateLead, showToast } = useApp()

  const [contact, setContact] = useState('')
  const [outcome, setOutcome] = useState<CallOutcome>('Connected')
  const [durationMinutes, setDurationMinutes] = useState('4')
  const [discussion, setDiscussion] = useState('')
  const [decision, setDecision] = useState('')
  const [notInterestedReason, setNotInterestedReason] = useState('')
  const [nextStep, setNextStep] = useState('Follow up on action items')
  const [nextStepDueDate, setNextStepDueDate] = useState(addDaysIso(TODAY_ISO, 1))
  const [confirmStageMove, setConfirmStageMove] = useState(false)
  const [targetStage, setTargetStage] = useState<StageId>(2)
  const [demoDate, setDemoDate] = useState(addDaysIso(TODAY_ISO, 2))
  const [demoTime, setDemoTime] = useState('11:00')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [initializedForId, setInitializedForId] = useState<string | null>(null)

  if (open && lead && initializedForId !== lead.id) {
    setInitializedForId(lead.id)
    setContact(lead.contacts[0]?.name ?? '')
    setOutcome('Connected')
    setDurationMinutes('4')
    setDiscussion('')
    setDecision('')
    setNotInterestedReason('')
    setNextStep('Follow up on action items')
    setNextStepDueDate(addDaysIso(TODAY_ISO, 1))
    setConfirmStageMove(false)
    setTargetStage(getSuggestedStage('Connected', lead.stage))
    setDemoDate(addDaysIso(TODAY_ISO, 2))
    setDemoTime('11:00')
    setErrorMsg(null)
  }

  if (!open && initializedForId !== null) {
    setInitializedForId(null)
  }

  const suggestedStageId = useMemo(
    () => (lead ? getSuggestedStage(outcome, lead.stage) : 1),
    [lead, outcome]
  )

  const handleOutcomeSelect = (nextOutcome: CallOutcome) => {
    setOutcome(nextOutcome)
    setErrorMsg(null)
    if (lead) {
      setTargetStage(getSuggestedStage(nextOutcome, lead.stage))
    }
    if (nextOutcome === 'Demo agreed') {
      setNextStep('Conduct scheduled product demo')
    } else if (nextOutcome === 'Call back') {
      setNextStep('Callback as requested')
    } else if (nextOutcome === 'No answer') {
      setNextStep('Retry call in next slot')
    }
  }

  const quickPickDates = [
    { label: 'Tomorrow', date: addDaysIso(TODAY_ISO, 1) },
    { label: '3 days', date: addDaysIso(TODAY_ISO, 3) },
    { label: 'Next week', date: addDaysIso(TODAY_ISO, 7) },
  ]

  const effectiveStageMove = confirmStageMove ? targetStage : lead?.stage ?? 1
  const requiresDemoDateTime = confirmStageMove && effectiveStageMove === 5

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!lead) return

    if (outcome === 'Connected' && !decision.trim()) {
      setErrorMsg('"What was decided?" is required when outcome is Connected.')
      return
    }

    if (outcome === 'Not interested' && !notInterestedReason.trim()) {
      setErrorMsg('Please provide a reason for Not interested.')
      return
    }

    if (requiresDemoDateTime && (!demoDate || !demoTime)) {
      setErrorMsg('Stage #5 (Scheduled Demo) requires a demo date and time.')
      return
    }

    const prevStage = lead.stage
    const prevNextCallback = lead.nextCallback
    const parsedMins = Math.max(1, Number.parseInt(durationMinutes, 10) || 1)
    const nextStage = confirmStageMove ? targetStage : lead.stage

    const createdLog = addCallLog({
      stageAfter: nextStage,
      leadId: lead.id,
      rep: lead.rep,
      contact: contact || lead.contacts[0]?.name || 'Primary Contact',
      dateTime: '2026-12-26T15:35:00.000Z',
      durationSeconds: outcome === 'No answer' ? 20 : parsedMins * 60,
      outcome,
      discussion:
        discussion.trim() ||
        (outcome === 'No answer'
          ? 'Attempted call; no answer.'
          : 'Spoke with stakeholder on next steps.'),
      decision:
        decision.trim() ||
        (outcome === 'Not interested'
          ? `Not interested: ${notInterestedReason.trim()}`
          : outcome === 'Demo agreed'
            ? 'Agreed to schedule a product demo.'
            : `${outcome} logged.`),
      nextStep: nextStep.trim() || 'Follow up',
      nextStepOwner: lead.rep,
      nextStepDueDate,
      notInterestedReason:
        outcome === 'Not interested' ? notInterestedReason.trim() : undefined,
      demoDateTime: requiresDemoDateTime ? `${demoDate}T${demoTime}` : undefined,
    })

    updateLead(lead.id, {
      stage: nextStage,
      ...(requiresDemoDateTime ? {demoStart: createdLog.demoDateTime, demoCompleted: false} : {}),
      nextCallback: nextStepDueDate,
    })

    onOpenChange(false)
    onCallLogged(lead.id)

    showToast({
      title: `Call logged · ${lead.college}`,
      description: confirmStageMove
        ? `Moved to ${stages.find((s) => s.id === nextStage)?.label ?? ''}`
        : `Outcome: ${outcome}`,
      onUndo: () => {
        deleteCallLog(createdLog.id)
        updateLead(lead.id, {
          stage: prevStage,
          demoStart: lead.demoStart, demoCompleted: lead.demoCompleted,
          nextCallback: prevNextCallback,
        })
        onUndoCallLogged?.(lead.id)
      },
    })
  }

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
            variants={drawerPanelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-card shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-border px-6 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="brand-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]">
                  <PhoneCall size={16} strokeWidth={1.75} className="text-white" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-[16px] font-semibold text-foreground">
                    Log call · {lead.college}
                  </h2>
                  <p className="truncate text-[12px] text-muted-foreground tabular-nums">
                    {lead.maskedPhone} · {lead.city}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close log call sheet"
                className="rounded-[10px] p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            {/* Fast <30s Form */}
            <form
              onSubmit={handleSubmit}
              className="flex flex-1 flex-col justify-between overflow-y-auto p-6"
            >
              <div className="space-y-4">
                {/* 1. Outcome Chips */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">
                    1. Outcome
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {OUTCOMES.map((item) => {
                      const active = outcome === item
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => handleOutcomeSelect(item)}
                          className={cn(
                            'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                            active
                              ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                              : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                          )}
                        >
                          {item}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Contact & Duration */}
                <div className="grid grid-cols-3 gap-3">
                  <label className="col-span-2 space-y-1 text-xs font-medium text-foreground">
                    <span>Spoke to</span>
                    <GlassSelect
                      value={contact}
                      onValueChange={setContact}
                      className="w-full"
                      options={lead.contacts.map((c) => ({
                        value: c.name,
                        label: `${c.name} (${c.role})`,
                      }))}
                    />
                  </label>
                  <label className="space-y-1 text-xs font-medium text-foreground">
                    <span>Mins</span>
                    <input
                      type="number"
                      min={1}
                      max={90}
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(e.target.value)}
                      className="h-9 w-full rounded-[10px] border border-input bg-background px-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </label>
                </div>

                {/* Not Interested Reason (Required) */}
                {outcome === 'Not interested' && (
                  <label className="block space-y-1 text-xs font-medium text-foreground">
                    <span>
                      Reason for Not interested <span className="text-destructive">*</span>
                    </span>
                    <input
                      type="text"
                      value={notInterestedReason}
                      onChange={(e) => {
                        setNotInterestedReason(e.target.value)
                        setErrorMsg(null)
                      }}
                      placeholder="e.g. Budget frozen, already using competitor"
                      className="h-9 w-full rounded-[10px] border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </label>
                )}

                {/* 2. What was decided? (Required if Connected) */}
                <label className="block space-y-1 text-xs font-medium text-foreground">
                  <span>
                    2. What was decided?{' '}
                    {outcome === 'Connected' && (
                      <span className="text-destructive">*</span>
                    )}
                  </span>
                  <input
                    type="text"
                    value={decision}
                    onChange={(e) => {
                      setDecision(e.target.value)
                      setErrorMsg(null)
                    }}
                    placeholder={
                      outcome === 'Connected'
                        ? 'Required: e.g. Approved Pro Flagship demo with Dean'
                        : 'Optional summary of decision'
                    }
                    className="h-9 w-full rounded-[10px] border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </label>

                <label className="block space-y-1 text-xs font-medium text-foreground">
                  <span>What was discussed? (short)</span>
                  <input
                    type="text"
                    value={discussion}
                    onChange={(e) => setDiscussion(e.target.value)}
                    placeholder="Quick 1-line note"
                    className="h-9 w-full rounded-[10px] border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </label>

                {/* 3. Next step + Quick Pick Dates */}
                <div className="space-y-2 rounded-[12px] border border-border bg-background/60 p-3.5">
                  <label className="block space-y-1 text-xs font-semibold text-foreground">
                    <span>3. Next step &amp; due date</span>
                    <input
                      type="text"
                      value={nextStep}
                      onChange={(e) => setNextStep(e.target.value)}
                      className="h-9 w-full rounded-[10px] border border-input bg-card px-3 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {quickPickDates.map((qp) => (
                      <button
                        key={qp.label}
                        type="button"
                        onClick={() => setNextStepDueDate(qp.date)}
                        className={cn(
                          'rounded-[8px] border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                          nextStepDueDate === qp.date
                            ? 'border-primary bg-secondary text-primary'
                            : 'border-border bg-card text-muted-foreground hover:text-foreground'
                        )}
                      >
                        {qp.label}
                      </button>
                    ))}
                    <input
                      type="date"
                      value={nextStepDueDate}
                      onChange={(e) => setNextStepDueDate(e.target.value)}
                      className="ml-auto h-7 rounded-[8px] border border-input bg-card px-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                </div>

                {/* 4. Suggested Stage Move (Rep Confirms, Never Automatic) */}
                <div className="space-y-2.5 rounded-[12px] border border-border bg-accent/35 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-foreground">
                        4. Suggested stage move
                      </p>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <span>{stages.find((s) => s.id === lead.stage)?.label}</span>
                        <ArrowRight className="h-3 w-3" />
                        <span className="font-semibold text-primary">
                          {stages.find((s) => s.id === suggestedStageId)?.label}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmStageMove((prev) => !prev)
                        setErrorMsg(null)
                      }}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                        confirmStageMove
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-card text-foreground hover:bg-accent'
                      )}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {confirmStageMove ? 'Confirmed' : 'Confirm move'}
                    </button>
                  </div>

                  {confirmStageMove && (
                    <div className="space-y-2.5 pt-1">
                      <GlassSelect
                        value={String(targetStage)}
                        onValueChange={(v) => {
                          setTargetStage(Number(v) as StageId)
                          setErrorMsg(null)
                        }}
                        className="w-full"
                        options={stages.map((s) => ({
                          value: String(s.id),
                          label: s.label,
                          dotColor: s.color,
                        }))}
                      />

                      {/* Stage #5 Scheduled Demo requires demo date & time */}
                      {targetStage === 5 && (
                        <div className="grid grid-cols-2 gap-2 rounded-[10px] border border-primary/30 bg-card p-2.5">
                          <label className="space-y-1 text-[11px] font-medium text-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-primary" />
                              Demo date <span className="text-destructive">*</span>
                            </span>
                            <input
                              type="date"
                              value={demoDate}
                              onChange={(e) => setDemoDate(e.target.value)}
                              className="h-8 w-full rounded-[8px] border border-input bg-background px-2 text-xs"
                            />
                          </label>
                          <label className="space-y-1 text-[11px] font-medium text-foreground">
                            <span>
                              Demo time <span className="text-destructive">*</span>
                            </span>
                            <input
                              type="time"
                              value={demoTime}
                              onChange={(e) => setDemoTime(e.target.value)}
                              className="h-8 w-full rounded-[8px] border border-input bg-background px-2 text-xs"
                            />
                          </label>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {errorMsg && (
                  <p className="rounded-[10px] border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                    {errorMsg}
                  </p>
                )}
              </div>

              <div className="mt-6 flex items-center justify-end gap-2 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Save Call</Button>
              </div>
            </form>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
