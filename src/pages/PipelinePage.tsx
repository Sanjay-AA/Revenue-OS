import { Kanban, Search } from 'lucide-react'
import React, { useMemo, useState } from 'react'
import { LogCallSheet } from '@/components/calls/LogCallSheet'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import { PipelineCard } from '@/components/pipeline/PipelineCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { GlassSelect } from '@/components/ui/glass-select'
import { ErrorState, LoadingState } from '@/components/ui/state-cards'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Lead, StageId } from '@/types/app'

type PipelineView = 'board' | 'all-deals' | 'won-lost'

const TODAY_ISO = '2026-12-26'

export function PipelinePage() {
  const {
    role,
    activeWorkspace,
    workspaceLabels,
    stages,
    leads,
    reps,
    getStage,
    getPlan,
    updateLead,
    updateLeadStage,
    getPageFilter,
    setPageFilter,
    resetPageFilters,
    showToast,
    isLoading,
    error,
    retryLoad,
  } = useApp()

  const view = getPageFilter('pipeline', 'view', 'board') as PipelineView
  const sourceFilter = getPageFilter(
    'pipeline',
    'source',
    role === 'Associate' ? 'mine' : 'ALL'
  )
  const stateFilter = getPageFilter('pipeline', 'state', 'ALL')
  const partnerFilter = getPageFilter('pipeline', 'partner', 'ALL')
  const search = getPageFilter('pipeline', 'search', '')

  const setView = (v: PipelineView) => setPageFilter('pipeline', 'view', v)
  const setSourceFilter = (v: string) => setPageFilter('pipeline', 'source', v)
  const setStateFilter = (v: string) => setPageFilter('pipeline', 'state', v)
  const setPartnerFilter = (v: string) => setPageFilter('pipeline', 'partner', v)
  const setSearch = (v: string) => setPageFilter('pipeline', 'search', v)

  const [dragOverStage, setDragOverStage] = useState<StageId | null>(null)
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null)
  const [callingLead, setCallingLead] = useState<Lead | null>(null)

  const myRepName = reps.find((r) => r.role === 'Associate')?.name ?? reps[0]?.name ?? ''

  const uniqueStates = useMemo(
    () => Array.from(new Set(leads.map((l) => l.state))).sort(),
    [leads]
  )

  const uniquePartners = useMemo(
    () => Array.from(new Set(leads.map((l) => l.partner))).sort(),
    [leads]
  )

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase()
    return leads.filter((lead) => {
      if (sourceFilter === 'mine' && lead.rep !== myRepName) return false
      if (sourceFilter === 'direct' && lead.partner !== 'Direct') return false
      if (sourceFilter === 'partner' && lead.partner === 'Direct') return false
      if (stateFilter !== 'ALL' && lead.state !== stateFilter) return false
      if (partnerFilter !== 'ALL' && lead.partner !== partnerFilter) return false
      if (!q) return true
      return (
        lead.college.toLowerCase().includes(q) ||
        lead.city.toLowerCase().includes(q) ||
        lead.contacts.some(c=>c.name.toLowerCase().includes(q)) ||
        lead.rep.toLowerCase().includes(q)
      )
    })
  }, [leads, sourceFilter, myRepName, stateFilter, partnerFilter, search])

  const headerMetrics = useMemo(() => {
    const active = filteredLeads.filter((l) => l.stage > 0 && l.stage < 8)
    const openValue = active
      .reduce((sum, l) => sum + getPlan(l.plan).priceInr, 0)
    return {
      activeCount: active.length,
      openValue,
    }
  }, [filteredLeads, getPlan])

  const boardStages = stages.filter(stage => stage.id >= 1 && stage.id <= 7).map(stage => {
    const items = filteredLeads.filter(lead => lead.stage === stage.id)
    return {
      ...stage,
      title: stage.shortLabel,
      items,
      value: items.reduce((sum,lead) => sum + getPlan(lead.plan).priceInr, 0),
    }
  })

  const handleMoveStage = (lead: Lead, targetStageId: StageId) => {
    if (lead.stage === targetStageId) return
    const prevStage = lead.stage
    const targetLabel =
      stages.find((s) => s.id === targetStageId)?.label ?? String(targetStageId)
    updateLeadStage(lead.id, targetStageId)
    showToast({
      title: `Moved · ${lead.college}`,
      description: `Now in ${targetLabel}`,
      onUndo: () => updateLeadStage(lead.id, prevStage),
    })
  }

  const handleScheduleTomorrow = (lead: Lead) => {
    const prevDate = lead.nextCallback
    updateLead(lead.id, { nextCallback: '2026-12-27' })
    showToast({
      title: `Scheduled · ${lead.college}`,
      description: 'Callback moved to tomorrow.',
      onUndo: () => updateLead(lead.id, { nextCallback: prevDate }),
    })
  }

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, leadId: string) => {
    e.dataTransfer.setData('text/plain', leadId)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetStageId: StageId) => {
    e.preventDefault()
    setDragOverStage(null)
    const leadId = e.dataTransfer.getData('text/plain')
    const lead = leads.find((l) => l.id === leadId)
    if (lead) handleMoveStage(lead, targetStageId)
  }

  if (error) return <ErrorState message={error} onRetry={retryLoad} />
  if (isLoading) return <LoadingState rows={5} />

  const wonAndLostLeads = filteredLeads.filter(
    (l) => l.stage === 0 || l.stage >= 8
  )

  return (
    <div className="space-y-4">
      {/* Header: "19 active leads · ₹47.2L open value" */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[12px] font-medium text-muted-foreground">
            {activeWorkspace.name}
          </p>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-foreground">
            Pipeline
          </h1>
          <p className="text-[13px] font-medium text-muted-foreground tabular-nums">
            {headerMetrics.activeCount} active leads · {formatINR(headerMetrics.openValue)} open value
          </p>
        </div>

        {/* Views: Board, All deals, Won & lost */}
        <div className="inline-flex rounded-[10px] border border-border bg-card p-0.5 text-[13px]">
          {(
            [
              { id: 'board', label: 'Board' },
              { id: 'all-deals', label: 'All deals' },
              { id: 'won-lost', label: 'Won & lost' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={cn(
                'rounded-[8px] px-3.5 py-1.5 font-medium transition-colors cursor-pointer',
                view === item.id
                  ? 'bg-secondary text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters: source, state, partner, search */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[20px] border border-border bg-card p-3">
        <div className="relative min-w-[200px] flex-1 max-w-xs">
          <Search
            size={15}
            strokeWidth={1.5}
            className="absolute left-3 top-2.5 text-muted-foreground"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${workspaceLabels.entitySingular.toLowerCase()}, city, rep...`}
            className="h-9 w-full rounded-[10px] border border-input bg-muted/40 pl-9 pr-3 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <GlassSelect
            ariaLabel="Filter by source"
            value={sourceFilter}
            onValueChange={setSourceFilter}
            options={[
              { value: 'ALL', label: 'All sources' },
              { value: 'mine', label: 'My leads' },
              { value: 'direct', label: 'Direct' },
              { value: 'partner', label: 'Partner-sourced' },
            ]}
          />

          <GlassSelect
            ariaLabel="Filter by state"
            value={stateFilter}
            onValueChange={setStateFilter}
            options={[
              { value: 'ALL', label: 'All states' },
              ...uniqueStates.map((st) => ({ value: st, label: st })),
            ]}
          />

          <GlassSelect
            ariaLabel="Filter by partner"
            value={partnerFilter}
            onValueChange={setPartnerFilter}
            align="end"
            options={[
              { value: 'ALL', label: 'All partners' },
              ...uniquePartners.map((p) => ({ value: p, label: p })),
            ]}
          />

          {(sourceFilter !== 'ALL' ||
            stateFilter !== 'ALL' ||
            partnerFilter !== 'ALL' ||
            search) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => resetPageFilters('pipeline')}
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      <details className="text-[13px] text-muted-foreground">
        <summary className="cursor-pointer text-primary">How values work</summary>
        <p className="mt-2">Each stage shows the sum of its lead plan prices. Open value includes stages 1 through 7.</p>
      </details>
      <div className="pipeline-scroll" aria-label="Open pipeline stages" role="region" tabIndex={0}>
        <div className="pipeline-grid">
          {boardStages.map(stage => (
            <button key={stage.id} className="glass glass-action stage-total" style={{borderTopColor:stage.color}}
              onClick={() => {
                setView('board')
                requestAnimationFrame(() => {
                  const lane = document.getElementById('lane-'+stage.id)
                  lane?.focus({preventScroll:true})
                  lane?.scrollIntoView({inline:'nearest', block:'nearest'})
                })
              }}>
              <span className="flex items-center justify-between gap-1 text-xs font-semibold">
                {stage.title}<span className="rounded-full bg-white/10 px-2 py-1">{stage.items.length}</span>
              </span>
              <span className="mt-2 block text-lg font-bold tabular-nums">{formatINR(stage.value)}</span>
            </button>
          ))}
        </div>
        {view === 'board' && (
          <div className="pipeline-grid mt-3">
          {boardStages.map((stage) => {
            const stageLeads = stage.items
            const isDropTarget = dragOverStage === stage.id

            return (
              <div
                key={stage.id}
                id={'lane-'+stage.id}
                tabIndex={-1}
                aria-label={stage.title}
                style={{borderTop:'2px solid '+stage.color}}
                onDragOver={(e) => {
                  e.preventDefault()
                  if (dragOverStage !== stage.id) setDragOverStage(stage.id)
                }}
                onDragLeave={() =>
                  setDragOverStage((prev) => (prev === stage.id ? null : prev))
                }
                onDrop={(e) => handleDrop(e, stage.id)}
                className={cn(
                  'pipeline-lane flex min-w-0 flex-col rounded-[18px] border border-border bg-card/55 p-2 transition-colors',
                  isDropTarget && 'border-primary/50 bg-secondary/40'
                )}
              >
                <h2 className="flex items-center gap-2 p-2 pb-3 text-xs font-semibold">
                  <span className="size-2 shrink-0 rounded-full" style={{background:stage.color}} />
                  {stage.title}
                </h2>
                <div className="flex-1 space-y-2.5">
                  {stageLeads.length === 0 ? (
                    <div className="rounded-[14px] border border-dashed border-border p-5 text-center text-[12px] text-muted-foreground">
                      <Kanban size={16} strokeWidth={1.5} className="mx-auto mb-1 opacity-60" />
                      Drop here
                    </div>
                  ) : (
                    stageLeads.map((lead) => (
                      <PipelineCard
                        key={lead.id}
                        lead={lead}
                        onOpenDrawer={(target) => setDrawerLead(target)}
                        onLogCall={(target) => setCallingLead(target)}
                        onScheduleTomorrow={handleScheduleTomorrow}
                        onMoveStage={handleMoveStage}
                        onDragStart={handleDragStart}
                      />
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      </div>

      {/* View 2 & 3: All deals / Won & lost table */}
      {view !== 'board' && (
        <div className="overflow-hidden rounded-[20px] border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-border bg-muted/50 text-[12px] font-medium text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">{workspaceLabels.entitySingular}</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Plan &amp; Value</th>
                  <th className="px-4 py-3">Rep</th>
                  <th className="px-4 py-3">Next callback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(view === 'all-deals' ? filteredLeads : wonAndLostLeads).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-[13px] text-muted-foreground">
                      No leads match this view.
                    </td>
                  </tr>
                ) : (
                  (view === 'all-deals' ? filteredLeads : wonAndLostLeads).map((lead) => {
                    const stage = getStage(lead.stage)
                    const plan = getPlan(lead.plan)
                    const isOverdue = lead.stage !== 0 && lead.nextCallback < TODAY_ISO
                    return (
                      <tr
                        key={lead.id}
                        onClick={() => setDrawerLead(lead)}
                        className="hover:bg-muted/50 cursor-pointer"
                      >
                        <td className="px-4 py-3">
                          <p className="font-semibold text-foreground">{lead.college}</p>
                          <p className="text-[12px] text-muted-foreground">{lead.city}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary">
                            {stage.id}. {stage.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          <span className="font-semibold text-foreground">
                            {formatINR(plan.priceInr)}
                          </span>{' '}
                          <span className="text-[12px] text-muted-foreground">
                            · {plan.name}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{lead.rep}</td>
                        <td
                          className={cn(
                            'px-4 py-3 tabular-nums',
                            isOverdue ? 'font-semibold text-red-700 dark:text-rose-300' : 'text-muted-foreground'
                          )}
                        >
                          {lead.nextCallback}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Lead Drawer */}
      <LeadDrawer
        lead={drawerLead ? (leads.find((l) => l.id === drawerLead.id) ?? drawerLead) : null}
        open={drawerLead !== null}
        onOpenChange={(open) => {
          if (!open) setDrawerLead(null)
        }}
        onLogCall={(lead) => {
          setDrawerLead(null)
          setCallingLead(lead)
        }}
      />

      {/* Log Call Sheet */}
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
