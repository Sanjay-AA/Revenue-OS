import {
  ArrowRightLeft,
  CalendarClock,
  Check,
  PhoneCall,
} from 'lucide-react'
import { motion } from 'motion/react'
import React from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import { kanbanLayoutTransition } from '@/lib/motion'
import { cn } from '@/lib/utils'
import type { Lead, StageId } from '@/types/app'

interface PipelineCardProps {
  lead: Lead
  onOpenDrawer: (lead: Lead) => void
  onLogCall: (lead: Lead) => void
  onScheduleTomorrow: (lead: Lead) => void
  onMoveStage: (lead: Lead, stageId: StageId) => void
  onDragStart: (e: React.DragEvent<HTMLDivElement>, leadId: string) => void
}

const TODAY_ISO = '2026-12-26'

function formatCallbackDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`)
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  })
}

export function PipelineCard({
  lead,
  onOpenDrawer,
  onLogCall,
  onScheduleTomorrow,
  onMoveStage,
  onDragStart,
}: PipelineCardProps) {
  const { stages, getPlan, callLogs } = useApp()
  const recent = callLogs.filter(c=>c.leadId===lead.id).sort((a,b)=>b.dateTime.localeCompare(a.dateTime))[0]

  const plan = getPlan(lead.plan)
  const isOverdue = lead.stage !== 0 && lead.nextCallback < TODAY_ISO

  return (
    <motion.div
      layout="position"
      transition={kanbanLayoutTransition}
      role="button"
      tabIndex={0}
      draggable
      onDragStartCapture={(e) => onDragStart(e, lead.id)}
      onClick={() => onOpenDrawer(lead)}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpenDrawer(lead)
        }
      }}
      className="pipeline-item group relative flex flex-col gap-2 rounded-[13px] border border-border bg-card p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
    >
      {/* City and Plan */}
      <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-muted-foreground">
        <span className="truncate">{lead.city}</span>
        <span className="max-w-[58%] truncate" title={plan.name}>{plan.name}</span>
      </div>

      {/* College */}
      <p className="break-words text-[13px] font-semibold leading-snug text-foreground">
        {lead.college}
      </p>

      {/* Deal Value & Rep */}
      <div className="flex flex-wrap items-center justify-between gap-1 text-[12px]">
        <span className="font-bold text-foreground tabular-nums">
          {formatINR(plan.priceInr)}
        </span>
        <span className="truncate text-muted-foreground">{lead.rep}</span>
      </div>

      {recent && <div className="rounded-lg bg-white/5 p-2 text-xs">
        <p className="text-primary text-[11px]">{recent.outcome} · {formatCallbackDate(recent.dateTime.slice(0,10))}</p>
        <p className="mt-1 line-clamp-2" title={recent.nextStep}>{recent.nextStep}</p>
      </div>}
      {/* Next Callback & Actions */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-[11px]"
        onClick={(e) => e.stopPropagation()}
      >
        <span
          className={cn(
            'font-medium tabular-nums',
            isOverdue ? 'text-red-700 dark:text-rose-300 font-semibold' : 'text-muted-foreground'
          )}
        >
          {formatCallbackDate(lead.nextCallback)}
        </span>

        <div className="flex w-full items-center justify-between gap-1">
          <button
            type="button"
            aria-label={`Call ${lead.college}`}
            onClick={() => onLogCall(lead)}
            className="flex h-7 w-7 items-center justify-center rounded-[8px] border border-border bg-muted/40 text-foreground hover:bg-muted cursor-pointer"
          >
            <PhoneCall size={13} strokeWidth={1.6} />
          </button>

          <button
            type="button"
            aria-label={`Schedule ${lead.college} tomorrow`}
            onClick={() => onScheduleTomorrow(lead)}
            className="flex h-7 w-7 items-center justify-center rounded-[8px] border border-border bg-muted/40 text-foreground hover:bg-muted cursor-pointer"
          >
            <CalendarClock size={13} strokeWidth={1.6} />
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex h-7 items-center gap-1 rounded-[8px] border border-border bg-muted/40 px-2 text-[11px] font-semibold text-foreground hover:bg-muted cursor-pointer"
              >
                <ArrowRightLeft size={12} strokeWidth={1.6} />
                Move
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Move stage</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {stages.map((s) => (
                <DropdownMenuItem
                  key={s.id}
                  onClick={() => onMoveStage(lead, s.id)}
                  className="flex items-center justify-between"
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    <span className="truncate">
                      {s.id}. {s.label}
                    </span>
                  </span>
                  {lead.stage === s.id && <Check size={13} />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </motion.div>
  )
}
