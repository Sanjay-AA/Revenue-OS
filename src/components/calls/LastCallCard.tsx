import {
  ArrowUpRight,
  Calendar,
  Clock,
  PhoneOff,
  User,
} from 'lucide-react'
import { formatDuration } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { CallLog, CallOutcome } from '@/types/app'

interface LastCallCardProps {
  call: CallLog | null
  onViewAllCalls?: () => void
  compact?: boolean
  className?: string
}

const OUTCOME_CHIP_STYLES: Record<CallOutcome, string> = {
  Connected: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Demo agreed': 'bg-secondary text-primary border-primary/20',
  'Call back': 'bg-amber-50 text-amber-700 border-amber-200',
  'No answer': 'bg-muted text-muted-foreground border-border',
  'Not interested': 'bg-red-50 text-red-700 border-red-200',
}

function formatCallDateTime(iso: string): string {
  const date = new Date(iso)
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function formatShortDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`)
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function LastCallCard({
  call,
  onViewAllCalls,
  compact = false,
  className,
}: LastCallCardProps) {
  if (!call) {
    return (
      <div
        className={cn(
          'rounded-[16px] border border-dashed border-border bg-card p-5 text-center',
          className
        )}
      >
        <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-[10px] bg-muted text-muted-foreground">
          <PhoneOff size={18} strokeWidth={1.5} />
        </div>
        <p className="text-[14px] font-medium text-foreground">No calls yet</p>
        {onViewAllCalls && (
          <button
            type="button"
            onClick={onViewAllCalls}
            className="mt-2 inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline cursor-pointer"
          >
            View all calls
            <ArrowUpRight size={14} strokeWidth={1.5} />
          </button>
        )}
      </div>
    )
  }

  return (
    <div
      className={cn(
        'rounded-[16px] border border-border bg-card',
        compact ? 'p-4 space-y-3' : 'p-4 space-y-3.5',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-muted-foreground">Last call</span>
        <span
          className={cn(
            'inline-flex items-center rounded-[8px] border px-2 py-0.5 text-[12px] font-medium',
            OUTCOME_CHIP_STYLES[call.outcome]
          )}
        >
          {call.outcome}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
          <User size={14} strokeWidth={1.5} className="text-muted-foreground" />
          {call.rep} → {call.contact}
        </span>
        <span className="inline-flex items-center gap-1">
          <Calendar size={14} strokeWidth={1.5} className="text-muted-foreground" />
          {formatCallDateTime(call.dateTime)}
        </span>
        <span className="inline-flex items-center gap-1 tabular-nums">
          <Clock size={14} strokeWidth={1.5} className="text-muted-foreground" />
          {formatDuration(call.durationSeconds)}
        </span>
      </div>

      <div className="rounded-[10px] bg-muted/70 p-3 space-y-1">
        <p className="text-[12px] font-medium text-muted-foreground">Discussed</p>
        <p className={cn('text-[14px] text-foreground', compact && 'line-clamp-2')}>
          {call.discussion}
        </p>
      </div>

      <div className="rounded-[10px] border border-primary/15 bg-secondary/60 p-3 space-y-1">
        <p className="text-[12px] font-medium text-primary">Decided</p>
        <p className={cn('text-[14px] font-medium text-foreground', compact && 'line-clamp-2')}>
          {call.decision}
        </p>
      </div>

      <div className="rounded-[10px] border border-border bg-muted/40 p-3 space-y-1">
        <p className="text-[12px] font-medium text-muted-foreground">Next step</p>
        <p className="text-[14px] font-medium text-foreground">{call.nextStep}</p>
        <div className="flex items-center justify-between pt-0.5 text-[12px] text-muted-foreground tabular-nums">
          <span>Owner: {call.nextStepOwner}</span>
          <span>Due: {formatShortDate(call.nextStepDueDate)}</span>
        </div>
      </div>

      {onViewAllCalls && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onViewAllCalls}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded cursor-pointer"
          >
            View all calls
            <ArrowUpRight size={14} strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  )
}
