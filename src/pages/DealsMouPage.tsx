import { ExternalLink, FileText, PhoneCall } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LogCallSheet } from '@/components/calls/LogCallSheet'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { InfoTooltip } from '@/components/ux/UxHelpers'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import { CountUpNumber } from '@/lib/motion'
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

  const [stageFilter, setStageFilter] = useState<'ALL' | 'pending' | 'won' | '6' | '7' | '8' | '9' | '10'>(
    'ALL'
  )
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null)
  const [callingLead, setCallingLead] = useState<Lead | null>(null)

  const dealStages = useMemo(
    () => stages.filter((s) => s.id >= 6 && s.id <= 10),
    [stages]
  )

  const deals = useMemo(() => {
    return leads
      .filter((l) => l.stage >= 6 && l.stage <= 10)
      .filter((l) => stageFilter === 'pending' ? l.stage < 8 : stageFilter === 'won' ? l.stage >= 8 : stageFilter === 'ALL' || String(l.stage) === stageFilter)
      .sort((a, b) => b.stage - a.stage)
  }, [leads, stageFilter])

  const totalDealValue = useMemo(
    () => leads.filter(l=>l.stage>=6).reduce((sum, l) => sum + getPlan(l.plan).priceInr, 0),
    [leads, getPlan]
  )

  return (
    <div className="space-y-4">
      {/* Transparent Header (like Pipeline) */}
      <div className="flex flex-col gap-1">
        <p className="text-[12px] font-medium text-muted-foreground">
          {activeWorkspace.name} · Agreements and closed sales
        </p>
        <div className="flex items-center gap-2">
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-foreground">
            {workspaceLabels.dealsLabel}
          </h1>
          <InfoTooltip termKey="mou" />
          <InfoTooltip termKey="pilot" />
        </div>
        <p className="text-[13px] text-muted-foreground">
          See which agreements are waiting on client signatures versus our onboarding team.
        </p>
      </div>

      {/* 1 Gradient Highlight Card + 2 Clean Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="brand-gradient rounded-[20px] p-5 text-white shadow-sm">
          <p className="text-[12px] font-medium text-white/80">Combined value</p>
          <p className="mt-2 text-[28px] font-bold leading-none tabular-nums">
            <CountUpNumber value={totalDealValue} format={formatINR} />
          </p>
          <p className="mt-2 text-[12px] text-white/80 tabular-nums">
            {leads.filter(l=>l.stage>=6).length} opportunities
          </p>
        </div>
        <div className="rounded-[20px] border border-border bg-card p-5">
          <p className="text-[12px] font-medium text-muted-foreground">In progress</p>
          <p className="mt-2 text-[32px] font-bold leading-none text-foreground tabular-nums">
            {leads.filter((l) => l.stage === 6 || l.stage === 7).length}
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">{formatINR(leads.filter(l=>l.stage===6 || l.stage===7).reduce((sum,l)=>sum+getPlan(l.plan).priceInr,0))} potential</p>
        </div>
        <div className="rounded-[20px] border border-border bg-card p-5">
          <p className="text-[12px] font-medium text-muted-foreground">Won &amp; pilot</p>
          <p className="mt-2 text-[32px] font-bold leading-none text-emerald-700 dark:text-emerald-300 tabular-nums">
            {leads.filter((l) => l.stage >= 8 && l.stage <= 10).length}
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">{formatINR(leads.filter(l=>l.stage>=8).reduce((sum,l)=>sum+getPlan(l.plan).priceInr,0))} signed &amp; pilot value</p>
        </div>
      </div>

      {/* Stage Filter Pills (#6-#7) */}
      <div className="flex flex-wrap items-center gap-2">
        {(['ALL','pending','won'] as const).map((v,i)=>
          <Button key={v} variant={stageFilter===v?'default':'outline'} onClick={()=>setStageFilter(v)}>{['All deals','In progress','Won & pilot'][i]}</Button>
        )}
        <select aria-label="Agreement stage" className="crm-control" value={Number(stageFilter)?stageFilter:''} onChange={e=>setStageFilter((e.target.value||'ALL') as typeof stageFilter)}>
          <option value="">All stages</option>
          {dealStages.map(stage=><option key={stage.id} value={stage.id}>{stage.label}</option>)}
        </select>
      </div>
      <h2 className="font-semibold">Agreements · {deals.length}</h2>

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
                <th className="px-4 py-3 font-medium">Next callback</th>
                <th className="px-4 py-3 font-medium">Document</th>
                <th className="px-4 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {deals.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[14px] text-muted-foreground">
                    No deals in Agreements and closed sales.
                  </td>
                </tr>
              ) : (
                deals.map((lead) => {
                  const stage = getStage(lead.stage)
                  const plan = getPlan(lead.plan)
                  const docUrl = getDocumentUrl(lead, workspaceId)
                  const pendingText =
                    lead.stage <= 7
                      ? 'Signed agreement pending'
                      : 'Pilot kickoff & onboarding'
                  const whoActs =
                    lead.stage <= 7
                      ? `Client (${lead.contacts[0]?.name ?? 'Stakeholder'})`
                      : `Our team (${lead.rep})`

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
                      <td className="px-4 py-3 space-y-1">
                        <Badge variant={lead.stage >= 8 ? 'default' : 'secondary'}>
                          {stage.label}
                        </Badge>
                        <p className="text-[11px] text-muted-foreground">
                          {pendingText} · <span className="font-medium text-foreground">{whoActs}</span>
                        </p>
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
