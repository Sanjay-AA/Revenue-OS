import {
  Check,
  ChevronDown,
  Clock,
  Globe,
  Pencil,
  Phone,
  PhoneCall,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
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
import type { CallLog, Lead } from '@/types/app'

interface PipelineCardProps {
  lead: Lead
  lastCall: CallLog | null
  onOpenDrawer: (lead: Lead, edit?: boolean) => void
  onLogCall: (lead: Lead) => void
  onQuickPitch: (lead: Lead) => void
  onArchive: (lead: Lead) => void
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
  lastCall,
  onOpenDrawer,
  onLogCall,
  onQuickPitch,
  onArchive,
  onDragStart,
}: PipelineCardProps) {
  const { getStage, getPlan, reps, updateLead, showToast } = useApp()

  const stage = getStage(lead.stage)
  const plan = getPlan(lead.plan)
  const primaryContact = lead.contacts[0]
  const isOverdue = lead.stage !== 8 && lead.nextCallback < TODAY_ISO

  const handleGoogleTpo = (e: React.MouseEvent) => {
    e.stopPropagation()
    const query = encodeURIComponent(`${lead.college} ${lead.city} TPO placement officer`)
    window.open(`https://www.google.com/search?q=${query}`, '_blank', 'noopener,noreferrer')
  }

  const handleAssignRep = (repName: string) => {
    if (repName === lead.rep) return
    updateLead(lead.id, { rep: repName })
    showToast({
      title: `Assigned · ${lead.college}`,
      description: `Owner updated to ${repName}.`,
    })
  }

  return (
    <motion.div
      layout="position"
      transition={kanbanLayoutTransition}
      role="button"
      tabIndex={0}
      draggable
      onDragStartCapture={(e) => onDragStart(e, lead.id)}
      onClick={() => onOpenDrawer(lead, false)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpenDrawer(lead, false)
        }
      }}
      className="flex flex-col gap-2.5 rounded-[20px] border border-border bg-card p-3.5 backdrop-blur-md shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-grab active:cursor-grabbing"
    >
      {/* Header: College + Edit & Archive */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-bold text-foreground" title={lead.college}>
            {lead.college}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {lead.city}, {lead.state} · {lead.tier} · {lead.type}
          </p>
        </div>
        <div
          className="flex shrink-0 items-center gap-0.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            aria-label={`Edit ${lead.college}`}
            onClick={() => onOpenDrawer(lead, true)}
            className="rounded-[8px] p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <Pencil size={14} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            aria-label={`Archive ${lead.college}`}
            onClick={() => onArchive(lead)}
            className="rounded-[8px] p-1 text-muted-foreground hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/15 cursor-pointer"
          >
            <Trash2 size={14} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Stage Pill */}
      <div className="flex items-center gap-2 text-[11px]">
        <span className="shrink-0 text-muted-foreground">Stage:</span>
        <span className="inline-flex min-w-0 flex-1 items-center gap-1.5 rounded-[8px] bg-primary/10 px-2.5 py-1 font-semibold text-primary">
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: stage.color }}
          />
          <span className="truncate">
            Stage {stage.id}: {stage.label}
          </span>
        </span>
      </div>

      {/* Plan & Partner Pills */}
      <div className="grid grid-cols-2 gap-1.5 text-[11px]">
        <span className="truncate rounded-[8px] bg-primary/10 px-2.5 py-1 font-semibold text-primary tabular-nums">
          {plan.name} · {formatINR(plan.priceInr)}
        </span>
        <span className="truncate rounded-[8px] bg-muted/80 px-2.5 py-1 font-medium text-foreground/85">
          {lead.partner}
        </span>
      </div>

      {/* Primary Contact, Phone & Count */}
      <div className="flex items-center justify-between gap-2 rounded-[10px] bg-muted/45 px-2.5 py-2 text-[11px]">
        <div className="flex min-w-0 items-center gap-2">
          <Phone size={13} strokeWidth={1.5} className="shrink-0 text-muted-foreground" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">
              {primaryContact?.name ?? 'Primary Contact'}
            </p>
            <p className="truncate font-mono text-[10px] text-muted-foreground tabular-nums">
              {lead.maskedPhone}
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-muted-foreground tabular-nums">
          <Users size={13} strokeWidth={1.5} />
          {lead.contacts.length}
        </span>
      </div>

      {/* Last Call 1-line decision */}
      <p
        className="truncate text-[11px] text-muted-foreground"
        title={lastCall?.decision ?? 'No calls yet'}
      >
        <span className="font-medium text-foreground/80">Last call:</span>{' '}
        {lastCall?.decision ?? 'No calls yet'}
      </p>

      {/* Action Pills Grid */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleGoogleTpo}
          className="inline-flex h-7 items-center gap-1 rounded-[8px] border border-border bg-muted/60 px-2 text-[11px] font-medium text-foreground hover:bg-muted cursor-pointer"
        >
          <Globe size={12} strokeWidth={1.5} />
          Google TPO
        </button>
        <button
          type="button"
          onClick={() => onOpenDrawer(lead, false)}
          className="inline-flex h-7 items-center gap-1 rounded-[8px] border border-border bg-muted/60 px-2 text-[11px] font-medium text-foreground hover:bg-muted cursor-pointer"
        >
          <UserPlus size={12} strokeWidth={1.5} />
          Contacts
        </button>
        <button
          type="button"
          onClick={() => onLogCall(lead)}
          className="inline-flex h-7 items-center gap-1 rounded-[8px] bg-primary px-2.5 text-[11px] font-semibold text-primary-foreground cursor-pointer"
        >
          <PhoneCall size={12} strokeWidth={1.75} />
          Log Call
        </button>
        <button
          type="button"
          onClick={() => onQuickPitch(lead)}
          className="inline-flex h-7 items-center gap-1 rounded-[8px] bg-primary/10 px-2 text-[11px] font-semibold text-primary hover:bg-primary/15 cursor-pointer"
        >
          <Sparkles size={12} strokeWidth={1.5} />
          Quick Pitch
        </button>
      </div>

      {/* Footer: Callback Date Pill + Neat Rep Assigning Dropdown */}
      <div
        className="flex items-center justify-between gap-2 border-t border-border pt-2 text-[11px]"
        onClick={(e) => e.stopPropagation()}
      >
        <span
          className={cn(
            'inline-flex shrink-0 items-center gap-1 rounded-[8px] px-2 py-1 font-medium tabular-nums',
            isOverdue
              ? 'bg-red-500/15 text-red-600 dark:text-red-400'
              : 'bg-muted/70 text-muted-foreground'
          )}
        >
          <Clock size={12} strokeWidth={1.5} />
          {formatCallbackDate(lead.nextCallback)}
        </span>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
          <span className="shrink-0 text-muted-foreground">Rep:</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`Assign rep for ${lead.college}`}
                className="inline-flex h-7 min-w-0 max-w-[130px] items-center justify-between gap-1 rounded-[8px] border border-border bg-card/80 px-2 text-[11px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <span className="truncate">{lead.rep}</span>
                <ChevronDown size={12} strokeWidth={1.5} className="shrink-0 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Assign Rep</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {reps.map((rep) => (
                <DropdownMenuItem
                  key={rep.id}
                  onClick={() => handleAssignRep(rep.name)}
                  className="flex items-center justify-between"
                >
                  <span className="truncate">{rep.name}</span>
                  {lead.rep === rep.name && (
                    <Check size={14} strokeWidth={1.75} className="text-primary" />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </motion.div>
  )
}
