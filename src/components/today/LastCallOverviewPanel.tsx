import { MapPin, Phone, PhoneCall } from 'lucide-react'
import { LastCallCard } from '@/components/calls/LastCallCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import type { CallLog, Lead } from '@/types/app'

interface LastCallOverviewPanelProps {
  lead: Lead | null
  lastCall: CallLog | null
  onCallClick: (lead: Lead) => void
  onViewAllCalls: (lead: Lead) => void
}

export function LastCallOverviewPanel({
  lead,
  lastCall,
  onCallClick,
  onViewAllCalls,
}: LastCallOverviewPanelProps) {
  const { getStage, getPlan, workspaceLabels } = useApp()

  if (!lead) {
    return (
      <aside className="rounded-[20px] border border-dashed border-border bg-card p-8 text-center shadow-2xs">
        <p className="text-[14px] font-medium text-foreground">No lead selected</p>
        <p className="mt-1 text-[12px] text-muted-foreground">
          Select a row from the queue to review its last call.
        </p>
      </aside>
    )
  }

  const stage = getStage(lead.stage)
  const plan = getPlan(lead.plan)
  const primaryContact = lead.contacts[0]

  return (
    <aside className="sticky top-0 rounded-[20px] border border-border bg-card p-5 shadow-2xs space-y-4">
      <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">{stage.label}</Badge>
            <span className="text-[12px] text-muted-foreground">
              {lead.tier} · {lead.type}
            </span>
          </div>
          <h3 className="truncate text-[16px] font-semibold text-foreground">
            {lead.college}
          </h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MapPin size={14} strokeWidth={1.5} />
              {lead.city}, {lead.state}
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Phone size={14} strokeWidth={1.5} />
              {lead.maskedPhone}
            </span>
          </div>
        </div>

        <Button size="sm" onClick={() => onCallClick(lead)}>
          <PhoneCall size={15} strokeWidth={1.75} />
          Call
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-[12px] bg-muted/70 p-3.5">
        <div className="space-y-0.5">
          <p className="text-[12px] text-muted-foreground">Primary contact</p>
          <p className="text-[14px] font-medium text-foreground">
            {primaryContact?.name ?? '—'}
          </p>
          <p className="text-[12px] text-muted-foreground">{primaryContact?.role ?? ''}</p>
        </div>
        <div className="space-y-0.5">
          <p className="text-[12px] text-muted-foreground">{workspaceLabels.planLabel}</p>
          <p className="text-[14px] font-medium text-foreground">{plan.name}</p>
          <p className="text-[13px] font-semibold text-primary tabular-nums">
            {formatINR(plan.priceInr)}
          </p>
        </div>
      </div>

      <LastCallCard
        call={lastCall}
        onViewAllCalls={() => onViewAllCalls(lead)}
        className="border-0 bg-transparent p-0"
      />
    </aside>
  )
}
