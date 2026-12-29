import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  History,
  Sparkles,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useApp } from '@/context/AppContext'
import { GLOSSARY_TERMS, STAGE_GUIDES, computeSinceLastVisit } from '@/lib/uxAnalytics'
import { cn } from '@/lib/utils'
import type { StageId } from '@/types/app'

export function InfoTooltip({
  termKey,
  customText,
  label,
}: {
  termKey?: keyof typeof GLOSSARY_TERMS
  customText?: string
  label?: string
}) {
  const entry = termKey ? GLOSSARY_TERMS[termKey] : null
  const text = customText ?? entry?.text ?? ''
  const title = label ?? entry?.term ?? 'Info'

  return (
    <Tooltip delayDuration={120}>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          aria-label={`Explain ${title}`}
          className="inline-flex h-4 w-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
        >
          <HelpCircle size={13} strokeWidth={1.75} />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs text-[12px] leading-relaxed">
        <span className="font-semibold">{title}: </span>
        {text}
      </TooltipContent>
    </Tooltip>
  )
}

export function StageGuideTooltip({
  stageId,
  stageLabel,
}: {
  stageId: StageId
  stageLabel: string
}) {
  const guide = STAGE_GUIDES[stageId]
  return (
    <Tooltip delayDuration={120}>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          aria-label={`What happens in ${stageLabel}?`}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <HelpCircle size={12} strokeWidth={1.75} />
          <span className="hidden sm:inline">Stage guide</span>
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs space-y-1 text-[12px] leading-relaxed">
        <p className="font-semibold">What happens in {stageLabel}?</p>
        <p>{guide.whatHappens}</p>
        <p className="text-muted-foreground">
          <span className="font-medium text-foreground">Next exit:</span> {guide.exitCriteria}
        </p>
      </TooltipContent>
    </Tooltip>
  )
}

export function GettingStartedChecklist({
  onStartTour,
}: {
  onStartTour?: () => void
}) {
  const {
    checklistState,
    checklistDismissed,
    setChecklistDismissed,
    signInAssociateToday,
  } = useApp()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)

  if (checklistDismissed) return null

  const items = [
    {
      id: 'signedIn',
      label: 'Sign in for today',
      done: checklistState.signedIn,
      action: () => signInAssociateToday(),
      actionLabel: 'Sign in',
    },
    {
      id: 'madeCall',
      label: 'Start a call from Today',
      done: checklistState.madeCall,
      action: () => navigate('/today'),
      actionLabel: 'Go to Today',
    },
    {
      id: 'loggedCall',
      label: 'Log the call decision',
      done: checklistState.loggedCall,
      action: () => navigate('/today'),
      actionLabel: 'Log call',
    },
    {
      id: 'movedStage',
      label: 'Move a lead to the next stage',
      done: checklistState.movedStage,
      action: () => navigate('/pipeline'),
      actionLabel: 'Open Pipeline',
    },
  ]

  const completedCount = items.filter((i) => i.done).length

  return (
    <section className="rounded-[20px] border border-border bg-card p-4 shadow-2xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles size={16} strokeWidth={1.6} className="text-primary" />
          <h2 className="text-[14px] font-semibold text-foreground">
            Getting started ({completedCount}/4)
          </h2>
          <span className="text-[12px] text-muted-foreground">
            Complete these 4 steps to learn the daily workflow
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {onStartTour && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onStartTour}
              className="h-7 px-2 text-[12px]"
            >
              4-step tour
            </Button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand checklist' : 'Collapse checklist'}
            className="rounded-[8px] p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          >
            {collapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
          </button>
          <button
            type="button"
            onClick={() => setChecklistDismissed(true)}
            aria-label="Dismiss checklist"
            className="rounded-[8px] p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.id}
              className={cn(
                'flex items-center justify-between gap-2 rounded-[12px] border border-border px-3 py-2 text-[12px]',
                item.done ? 'bg-muted/40 text-muted-foreground' : 'bg-muted/20 text-foreground'
              )}
            >
              <span className="flex items-center gap-2 min-w-0">
                <CheckCircle2
                  size={15}
                  strokeWidth={1.75}
                  className={item.done ? 'text-emerald-700 dark:text-emerald-300 shrink-0' : 'text-muted-foreground shrink-0'}
                />
                <span className={cn('truncate font-medium', item.done && 'line-through')}>
                  {item.label}
                </span>
              </span>
              {!item.done && (
                <button
                  type="button"
                  onClick={item.action}
                  className="shrink-0 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  {item.actionLabel}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export function SinceLastVisitBanner({
  onSelectLead,
}: {
  onSelectLead?: (leadId: string) => void
}) {
  const {
    leads,
    callLogs,
    lastVisitWindow,
    setLastVisitWindow,
    lastVisitSeen,
    markLastVisitSeen,
  } = useApp()
  const navigate = useNavigate()

  if (lastVisitSeen) return null

  const summary = computeSinceLastVisit(leads, callLogs, lastVisitWindow)

  return (
    <section className="rounded-[20px] border border-border bg-card p-4 shadow-2xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History size={16} strokeWidth={1.6} className="text-primary" />
          <h2 className="text-[14px] font-semibold text-foreground">
            Since your last visit
          </h2>
          <span className="text-[12px] text-muted-foreground">
            Activity summary over the last {lastVisitWindow} days
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-[10px] border border-border bg-muted p-0.5 text-[11px]">
            {([7, 30] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setLastVisitWindow(days)}
                className={cn(
                  'rounded-[8px] px-2.5 py-1 font-medium transition-colors cursor-pointer',
                  lastVisitWindow === days
                    ? 'bg-card text-foreground shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {days} days
              </button>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={markLastVisitSeen}
            className="h-7 px-2.5 text-[12px]"
          >
            Mark as seen
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-[12px]">
        <div className="rounded-[12px] border border-border bg-muted/25 px-3 py-2">
          <p className="text-muted-foreground">Stage changes</p>
          <p className="mt-0.5 text-[18px] font-bold text-foreground tabular-nums">
            {summary.stageMovedLeads.length}
          </p>
        </div>
        <div className="rounded-[12px] border border-border bg-muted/25 px-3 py-2">
          <p className="text-muted-foreground">Calls &amp; decisions</p>
          <p className="mt-0.5 text-[18px] font-bold text-foreground tabular-nums">
            {summary.callsLogged} · {summary.decisionsMade}
          </p>
        </div>
        <div className="rounded-[12px] border border-border bg-muted/25 px-3 py-2">
          <p className="text-muted-foreground">Newly overdue</p>
          <p className="mt-0.5 text-[18px] font-bold text-red-700 dark:text-rose-300 tabular-nums">
            {summary.newlyOverdue.length}
          </p>
        </div>
        <div className="rounded-[12px] border border-border bg-muted/25 px-3 py-2 flex items-center justify-between">
          <div>
            <p className="text-muted-foreground">Next focus</p>
            <p className="mt-0.5 text-[12px] font-semibold text-foreground">
              {summary.newlyOverdue.length > 0
                ? 'Clear overdue'
                : 'Review pipeline'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/today')}
            className="text-primary hover:underline cursor-pointer"
            aria-label="Go to Today"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {summary.recentDecisions.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <span className="font-medium text-muted-foreground">Recent decisions:</span>
          {summary.recentDecisions.map((d) => (
            <button
              key={`${d.leadId}-${d.decision}`}
              type="button"
              onClick={() => {
                if (onSelectLead) onSelectLead(d.leadId)
                else navigate('/leads')
              }}
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-border bg-muted/35 px-2.5 py-1 text-left hover:bg-muted cursor-pointer"
            >
              <span className="font-semibold text-foreground">{d.college}:</span>
              <span className="max-w-[220px] truncate text-muted-foreground">
                {d.decision}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

const TOUR_STEPS = [
  {
    title: '1. Start in Today',
    description:
      'Your prioritized call queue lives here. Each row tells you why the lead is listed (overdue, due today, or stalled) and what was decided last.',
    route: '/today',
  },
  {
    title: '2. Log Every Call in Under 30 Seconds',
    description:
      'Click Call on any lead to open the Log Call sheet. Pick an outcome, record the decision, set a next step, and confirm any suggested stage move.',
    route: '/today',
  },
  {
    title: '3. Track Deals in Pipeline',
    description:
      'See every stage from Start (#1) to Closed / Pilot Live (#7), spot stuck leads per column, and check "What happens in this stage?" guides.',
    route: '/pipeline',
  },
  {
    title: '4. Use Playbook Scripts Anytime',
    description:
      'Search call openers, demo follow-ups, and objection responses by stage—linked directly from Pipeline and the Lead Drawer.',
    route: '/playbook',
  },
]

export function OnboardingTourModal() {
  const { tourOpen, setTourOpen, completeTour } = useApp()
  const [stepIndex, setStepIndex] = useState(0)
  const navigate = useNavigate()

  const step = TOUR_STEPS[stepIndex]

  return (
    <Dialog open={tourOpen} onOpenChange={setTourOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <Badge variant="secondary">
              Step {stepIndex + 1} of {TOUR_STEPS.length}
            </Badge>
          </div>
          <DialogTitle className="pt-2">{step.title}</DialogTitle>
          <DialogDescription className="pt-1 leading-relaxed">
            {step.description}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-1.5 pt-1">
          {TOUR_STEPS.map((s, idx) => (
            <div
              key={s.title}
              className={cn(
                'h-1.5 flex-1 rounded-full transition-colors',
                idx <= stepIndex ? 'bg-primary' : 'bg-muted'
              )}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              completeTour()
              setStepIndex(0)
            }}
          >
            Skip tour
          </Button>
          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setStepIndex((i) => i - 1)}
              >
                Back
              </Button>
            )}
            {stepIndex < TOUR_STEPS.length - 1 ? (
              <Button
                type="button"
                onClick={() => {
                  const next = stepIndex + 1
                  setStepIndex(next)
                  navigate(TOUR_STEPS[next].route)
                }}
              >
                Next
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() => {
                  completeTour()
                  setStepIndex(0)
                }}
              >
                Finish tour
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function NeedsAttentionIcon({ severity }: { severity: 'high' | 'medium' }) {
  return (
    <AlertTriangle
      size={16}
      strokeWidth={1.75}
      className={severity === 'high' ? 'text-red-700 dark:text-rose-300 shrink-0' : 'text-amber-700 dark:text-amber-300 shrink-0'}
    />
  )
}
