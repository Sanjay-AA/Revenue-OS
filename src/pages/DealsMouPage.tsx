import { ExternalLink, FileText, PhoneCall } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LogCallSheet } from '@/components/calls/LogCallSheet'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import { CountUpNumber } from '@/lib/motion'
import { cn } from '@/lib/utils'
import type { Lead } from '@/types/app'

function getDocumentUrl(lead: Lead, workspaceId: string): string {
  const prefix = workspaceId === 'aivi-campus-os' ? 'MOU' : 'MSA'
  return `https://docs.revenue-os.local/${prefix}-${lead.id}.pdf`
}

export function DealsMouPage() {
  const {
    workspaceId,
    activeWorkspace,
    workspaceLabels,
    leads,
    stages,
    getStage,
    getPlan,
    showToast,
  } = useApp()

  const [stageFilter, setStageFilter] = useState<'ALL' | '6' | '7'>(
    'ALL'
  )
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null)
  const [callingLead, setCallingLead] = useState<Lead | null>(null)

  const dealStages = useMemo(
    () => stages.filter((s) => s.id === 6 || s.id === 7),
    [stages]
  )

  const deals = useMemo(() => {
    return leads
      .filter((l) => l.stage === 6 || l.stage === 7)
      .filter((l) => stageFilter === 'ALL' || String(l.stage) === stageFilter)
      .sort((a, b) => b.stage - a.stage)
  }, [leads, stageFilter])

  const totalDealValue = useMemo(
    () => deals.reduce((sum, l) => sum + getPlan(l.plan).priceInr, 0),
    [deals, getPlan]
  )

  return (
    <div className="space-y-4">
      {/* Transparent Header (like Pipeline) */}
      <div className="flex flex-col gap-1">
        <p className="text-[12px] font-medium text-muted-foreground">
          {activeWorkspace.name} · Stages #6–#7
        </p>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-foreground">
          {workspaceLabels.dealsLabel}
        </h1>
      </div>

      {/* 1 Gradient Highlight Card + 2 Clean Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="brand-gradient rounded-[20px] p-5 text-white shadow-sm">
          <p className="text-[12px] font-medium text-white/80">Total #6–#7 value</p>
          <p className="mt-2 text-[28px] font-bold leading-none tabular-nums">
            <CountUpNumber value={totalDealValue} format={formatINR} />
          </p>
          <p className="mt-2 text-[12px] text-white/80 tabular-nums">
            {deals.length} active agreements
          </p>
        </div>
        <div className="rounded-[20px] border border-border bg-card p-5">
          <p className="text-[12px] font-medium text-muted-foreground">MOU signing (#6)</p>
          <p className="mt-2 text-[32px] font-bold leading-none text-foreground tabular-nums">
            {leads.filter((l) => l.stage === 6).length}
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">Awaiting signature</p>
        </div>
        <div className="rounded-[20px] border border-border bg-card p-5">
          <p className="text-[12px] font-medium text-muted-foreground">Closed / pilot (#7)</p>
          <p className="mt-2 text-[32px] font-bold leading-none text-emerald-600 tabular-nums">
            {leads.filter((l) => l.stage === 7).length}
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">Live deployments</p>
        </div>
      </div>

      {/* Stage Filter Pills (#6-#7) */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setStageFilter('ALL')}
          className={cn(
            'h-9 rounded-[10px] border px-3.5 text-[13px] font-medium transition-colors cursor-pointer',
            stageFilter === 'ALL'
              ? 'border-primary/25 bg-secondary text-primary'
              : 'border-border bg-card text-muted-foreground hover:text-foreground'
          )}
        >
          All (#6–#7)
        </button>
        {dealStages.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStageFilter(String(s.id) as typeof stageFilter)}
            className={cn(
              'h-9 rounded-[10px] border px-3.5 text-[13px] font-medium transition-colors cursor-pointer',
              stageFilter === String(s.id)
                ? 'border-primary/25 bg-secondary text-primary'
                : 'border-border bg-card text-muted-foreground hover:text-foreground'
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Deals Table */}
      <div className="overflow-hidden rounded-[20px] border border-border bg-card shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-border bg-muted/60 text-[12px] font-medium text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">{workspaceLabels.entitySingular}</th>
                <th className="px-4 py-3 font-medium">Stage</th>
                <th className="px-4 py-3 font-medium">{workspaceLabels.planLabel}</th>
                <th className="px-4 py-3 font-medium">{workspaceLabels.repLabel}</th>
                <th className="px-4 py-3 font-medium">Milestone date</th>
                <th className="px-4 py-3 font-medium">Document</th>
                <th className="px-4 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {deals.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[14px] text-muted-foreground">
                    No deals in Stages #6–#7.
                  </td>
                </tr>
              ) : (
                deals.map((lead) => {
                  const stage = getStage(lead.stage)
                  const plan = getPlan(lead.plan)
                  const docUrl = getDocumentUrl(lead, workspaceId)

                  return (
                    <tr
                      key={lead.id}
                      tabIndex={0}
                      onClick={() => setDrawerLead(lead)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setDrawerLead(lead)
                        }
                      }}
                      className="transition-colors hover:bg-muted/60 focus:bg-muted/70 focus:outline-none cursor-pointer"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-foreground">{lead.college}</p>
                        <p className="text-[12px] text-muted-foreground">
                          {lead.city}, {lead.state}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={lead.stage === 7 ? 'default' : 'secondary'}>
                          {stage.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-primary tabular-nums">
                          {formatINR(plan.priceInr)}
                        </p>
                        <p className="text-[12px] text-muted-foreground">{plan.name}</p>
                      </td>
                      <td className="px-4 py-3 font-medium text-foreground/85">
                        {lead.rep}
                      </td>
                      <td className="px-4 py-3 font-medium text-foreground tabular-nums">
                        {lead.nextCallback}
                      </td>
                      <td
                        className="px-4 py-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            showToast({
                              title: 'Document link copied',
                              description: docUrl,
                            })
                          }
                          className="inline-flex h-8 items-center gap-1.5 rounded-[10px] border border-border bg-muted/60 px-2.5 text-[12px] font-medium text-primary hover:bg-muted cursor-pointer"
                        >
                          <FileText size={14} strokeWidth={1.5} />
                          <span>
                            {workspaceId === 'aivi-campus-os' ? 'MOU PDF' : 'MSA PDF'}
                          </span>
                          <ExternalLink size={12} strokeWidth={1.5} className="opacity-70" />
                        </button>
                      </td>
                      <td
                        className="px-4 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setCallingLead(lead)}
                        >
                          <PhoneCall size={14} strokeWidth={1.5} />
                          Log call
                        </Button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <LeadDrawer
        lead={
          drawerLead ? (leads.find((l) => l.id === drawerLead.id) ?? drawerLead) : null
        }
        open={drawerLead !== null}
        onOpenChange={(open) => {
          if (!open) setDrawerLead(null)
        }}
        onLogCall={(lead) => {
          setDrawerLead(null)
          setCallingLead(lead)
        }}
      />

      <LogCallSheet
        lead={callingLead}
        open={callingLead !== null}
        onOpenChange={(open) => {
          if (!open) setCallingLead(null)
        }}
        onCallLogged={() => {}}
      />
    </div>
  )
}
