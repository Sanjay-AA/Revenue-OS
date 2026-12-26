import { Kanban } from 'lucide-react'
import { motion } from 'motion/react'
import React, { useMemo, useRef, useState } from 'react'
import { LogCallSheet } from '@/components/calls/LogCallSheet'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import { PipelineCard } from '@/components/pipeline/PipelineCard'
import { QuickPitchDialog } from '@/components/pipeline/QuickPitchDialog'
import { GlassSelect } from '@/components/ui/glass-select'
import { ErrorState, LoadingState } from '@/components/ui/state-cards'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import {
  CountUpNumber,
  cardRiseVariants,
  hoverLiftMotion,
  staggerContainerVariants,
} from '@/lib/motion'
import { cn } from '@/lib/utils'
import type { CallLog, Lead, StageId } from '@/types/app'

const TODAY_ISO = '2026-12-26'

function getChevronClipPath(index: number): string {
  if (index === 0) {
    return 'polygon(0% 0%, calc(100% - 12px) 0%, 100% 50%, calc(100% - 12px) 100%, 0% 100%)'
  }
  return 'polygon(0% 0%, calc(100% - 12px) 0%, 100% 50%, calc(100% - 12px) 100%, 0% 100%, 12px 50%)'
}

export function PipelinePage() {
  const {
    activeWorkspace,
    workspaceLabels,
    stages,
    leads,
    reps,
    callLogs,
    getPlan,
    updateLeadStage,
    showToast,
    isLoading,
    error,
    retryLoad,
  } = useApp()

  const [ownershipFilter, setOwnershipFilter] = useState<'everyone' | 'my-leads'>(
    'everyone'
  )
  const [stateFilter, setStateFilter] = useState<string>('ALL')
  const [partnerFilter, setPartnerFilter] = useState<string>('ALL')
  const [highlightedStage, setHighlightedStage] = useState<StageId | null>(null)
  const [dragOverStage, setDragOverStage] = useState<StageId | null>(null)

  const [drawerState, setDrawerState] = useState<{
    lead: Lead | null
    edit: boolean
  }>({ lead: null, edit: false })
  const [callingLead, setCallingLead] = useState<Lead | null>(null)
  const [pitchLead, setPitchLead] = useState<Lead | null>(null)

  const columnRefs = useRef<Partial<Record<StageId, HTMLDivElement | null>>>({})
  const myRepName = reps[0]?.name ?? ''

  const uniqueStates = useMemo(
    () => Array.from(new Set(leads.map((l) => l.state))).sort(),
    [leads]
  )

  const uniquePartners = useMemo(
    () => Array.from(new Set(leads.map((l) => l.partner))).sort(),
    [leads]
  )

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      if (ownershipFilter === 'my-leads' && lead.rep !== myRepName) return false
      if (stateFilter !== 'ALL' && lead.state !== stateFilter) return false
      if (partnerFilter !== 'ALL' && lead.partner !== partnerFilter) return false
      return true
    })
  }, [leads, ownershipFilter, myRepName, stateFilter, partnerFilter])

  const lastCallByLeadId = useMemo(() => {
    const map = new Map<string, CallLog>()
    for (const log of callLogs) {
      const existing = map.get(log.leadId)
      if (!existing || log.dateTime > existing.dateTime) {
        map.set(log.leadId, log)
      }
    }
    return map
  }, [callLogs])

  const kpis = useMemo(() => {
    const active = filteredLeads.filter((l) => l.stage !== 8)
    const activeValue = active.reduce(
      (sum, l) => sum + getPlan(l.plan).priceInr,
      0
    )
    const demosScheduled = active.filter((l) => l.stage === 4).length
    const closedLive = active.filter((l) => l.stage === 7).length
    const overdue = active.filter((l) => l.nextCallback < TODAY_ISO).length

    return {
      activeCount: active.length,
      activeValue,
      demosScheduled,
      closedLive,
      overdue,
    }
  }, [filteredLeads, getPlan])

  const scrollToStage = (stageId: StageId) => {
    setHighlightedStage(stageId)
    columnRefs.current[stageId]?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    })
  }

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, leadId: string) => {
    e.dataTransfer.setData('text/plain', leadId)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, stageId: StageId) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (dragOverStage !== stageId) {
      setDragOverStage(stageId)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetStageId: StageId) => {
    e.preventDefault()
    setDragOverStage(null)
    const leadId = e.dataTransfer.getData('text/plain')
    if (!leadId) return

    const lead = leads.find((l) => l.id === leadId)
    if (!lead || lead.stage === targetStageId) return

    const prevStage = lead.stage
    const nextStageLabel =
      stages.find((s) => s.id === targetStageId)?.label ?? String(targetStageId)

    updateLeadStage(lead.id, targetStageId)
    showToast({
      title: `Moved · ${lead.college}`,
      description: `Stage updated to ${nextStageLabel}`,
      onUndo: () => updateLeadStage(lead.id, prevStage),
    })
  }

  const handleArchive = (lead: Lead) => {
    const prevStage = lead.stage
    updateLeadStage(lead.id, 8)
    showToast({
      title: `Archived · ${lead.college}`,
      description: 'Moved to #8 Not Interested',
      onUndo: () => updateLeadStage(lead.id, prevStage),
    })
  }

  if (error) return <ErrorState message={error} onRetry={retryLoad} />
  if (isLoading) return <LoadingState rows={5} />

  return (
    <div className="space-y-4">
      {/* Page Header (Dashboard-like) */}
      <div className="flex flex-col gap-1">
        <p className="text-[12px] font-medium text-muted-foreground">
          {activeWorkspace.name} · Stage board
        </p>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-foreground">
          Pipeline
        </h1>
      </div>

      {/* 5 Dashboard-like KPI Cards under the header (no bg gradient) */}
      <motion.section
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <motion.div
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          className="brand-gradient rounded-[22px] p-5 text-white shadow-sm"
        >
          <p className="text-[12px] font-medium text-white/80">Pipeline value</p>
          <p className="mt-2 text-[28px] font-bold leading-none tracking-tight tabular-nums">
            <CountUpNumber value={kpis.activeValue} format={formatINR} />
          </p>
          <p className="mt-2.5 text-[12px] text-white/80 tabular-nums">
            {kpis.activeCount} active deals
          </p>
        </motion.div>

        <motion.div
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          className="rounded-[22px] border border-border bg-card p-5 shadow-2xs"
        >
          <p className="text-[12px] font-medium text-muted-foreground">Active leads</p>
          <p className="mt-2 text-[32px] font-bold leading-none tracking-tight text-foreground tabular-nums">
            <CountUpNumber value={kpis.activeCount} />
          </p>
          <p className="mt-2.5 text-[12px] text-muted-foreground">Stages #1–#7</p>
        </motion.div>

        <motion.div
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          className="rounded-[22px] border border-border bg-card p-5 shadow-2xs"
        >
          <p className="text-[12px] font-medium text-muted-foreground">Demos (#4)</p>
          <p className="mt-2 text-[32px] font-bold leading-none tracking-tight text-foreground tabular-nums">
            <CountUpNumber value={kpis.demosScheduled} />
          </p>
          <p className="mt-2.5 text-[12px] text-muted-foreground">Scheduled demo</p>
        </motion.div>

        <motion.div
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          className="rounded-[22px] border border-border bg-card p-5 shadow-2xs"
        >
          <p className="text-[12px] font-medium text-muted-foreground">Closed / pilot (#7)</p>
          <p className="mt-2 text-[32px] font-bold leading-none tracking-tight text-foreground tabular-nums">
            <CountUpNumber value={kpis.closedLive} />
          </p>
          <p className="mt-2.5 text-[12px] text-muted-foreground">Closed / pilot live</p>
        </motion.div>

        <motion.div
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          className="rounded-[22px] border border-border bg-card p-5 shadow-2xs"
        >
          <p className="text-[12px] font-medium text-muted-foreground">Overdue</p>
          <p className="mt-2 text-[32px] font-bold leading-none tracking-tight text-red-600 tabular-nums">
            <CountUpNumber value={kpis.overdue} />
          </p>
          <p className="mt-2.5 text-[12px] text-muted-foreground">Callbacks past due</p>
        </motion.div>
      </motion.section>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-border bg-card px-4 py-3 shadow-2xs">
        <div className="inline-flex h-9 rounded-[10px] border border-border bg-muted p-0.5">
          <button
            type="button"
            onClick={() => setOwnershipFilter('everyone')}
            className={cn(
              'rounded-[8px] px-3 text-[13px] font-medium transition-colors cursor-pointer',
              ownershipFilter === 'everyone'
                ? 'bg-card text-foreground shadow-2xs'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Everyone
          </button>
          <button
            type="button"
            onClick={() => setOwnershipFilter('my-leads')}
            className={cn(
              'rounded-[8px] px-3 text-[13px] font-medium transition-colors cursor-pointer',
              ownershipFilter === 'my-leads'
                ? 'bg-card text-foreground shadow-2xs'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            My leads
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
              { value: 'ALL', label: `All ${workspaceLabels.partnerLabel.toLowerCase()}s` },
              ...uniquePartners.map((p) => ({ value: p, label: p })),
            ]}
          />
        </div>
      </div>

      {/* Chevron Stage Stepper (#1 - #8, filled to container, no horizontal scroll) */}
      <motion.div
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="rounded-[20px] border border-border bg-card p-2 shadow-2xs"
      >
        <div className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-8">
          {stages.map((stage, index) => {
            const count = filteredLeads.filter((l) => l.stage === stage.id).length
            const active = highlightedStage === stage.id
            return (
              <motion.button
                key={stage.id}
                variants={cardRiseVariants}
                type="button"
                onClick={() => scrollToStage(stage.id)}
                style={{
                  backgroundColor: stage.color,
                  clipPath: getChevronClipPath(index),
                }}
                className={cn(
                  'group relative flex min-w-0 flex-col justify-between py-2.5 text-left text-white transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                  index === 0 ? 'rounded-l-[12px] pl-3.5 pr-5' : 'pl-5 pr-5',
                  active ? 'opacity-100 brightness-110' : 'opacity-90 hover:opacity-100'
                )}
              >
                <div className="flex items-start justify-between gap-1">
                  <span className="text-[20px] font-bold leading-none tabular-nums">
                    {count}
                  </span>
                  <span className="text-[11px] font-semibold text-white/85 tabular-nums">
                    #{stage.id}
                  </span>
                </div>
                <span className="mt-1.5 truncate text-[12px] font-semibold leading-tight text-white">
                  {stage.label}
                </span>
              </motion.button>
            )
          })}
        </div>
      </motion.div>

      {/* 8-Column Kanban Board (300px columns, matching the 8 stages only) */}
      <motion.div
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="flex gap-4 overflow-x-auto pb-4"
      >
        {stages.map((stage) => {
          const stageLeads = filteredLeads.filter((l) => l.stage === stage.id)
          const isDropTarget = dragOverStage === stage.id
          const isHighlighted = highlightedStage === stage.id

          return (
            <motion.div
              key={stage.id}
              variants={cardRiseVariants}
              ref={(el) => {
                columnRefs.current[stage.id] = el
              }}
              onDragOver={(e) => handleDragOver(e, stage.id)}
              onDragLeave={() =>
                setDragOverStage((prev) => (prev === stage.id ? null : prev))
              }
              onDrop={(e) => handleDrop(e, stage.id)}
              style={{
                backgroundColor: isDropTarget ? `${stage.color}22` : `${stage.color}12`,
                borderColor: isDropTarget || isHighlighted ? `${stage.color}70` : `${stage.color}33`,
              }}
              className="flex w-[300px] shrink-0 flex-col rounded-[22px] border p-3 transition-colors"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: stage.color }}
                  />
                  <span className="text-muted-foreground tabular-nums">#{stage.id}</span>
                  <span>{stage.label}</span>
                </span>
                <span className="rounded-[8px] bg-card/80 px-2 py-0.5 text-[12px] font-semibold text-foreground tabular-nums">
                  {stageLeads.length}
                </span>
              </div>

              <div className="flex-1 space-y-3">
                {stageLeads.length === 0 ? (
                  <div className="rounded-[16px] border border-dashed border-border bg-card/50 p-6 text-center text-[12px] text-muted-foreground">
                    <Kanban size={18} strokeWidth={1.5} className="mx-auto mb-1.5 opacity-60" />
                    Drop {workspaceLabels.entitySingular.toLowerCase()} here
                  </div>
                ) : (
                  stageLeads.map((lead) => (
                    <PipelineCard
                      key={lead.id}
                      lead={lead}
                      lastCall={lastCallByLeadId.get(lead.id) ?? null}
                      onOpenDrawer={(target, edit = false) =>
                        setDrawerState({ lead: target, edit })
                      }
                      onLogCall={(target) => setCallingLead(target)}
                      onQuickPitch={(target) => setPitchLead(target)}
                      onArchive={handleArchive}
                      onDragStart={handleDragStart}
                    />
                  ))
                )}
              </div>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Lead Drawer */}
      <LeadDrawer
        lead={
          drawerState.lead
            ? (leads.find((l) => l.id === drawerState.lead?.id) ?? drawerState.lead)
            : null
        }
        open={drawerState.lead !== null}
        initialEditing={drawerState.edit}
        onOpenChange={(open) => {
          if (!open) setDrawerState({ lead: null, edit: false })
        }}
        onLogCall={(lead) => {
          setDrawerState({ lead: null, edit: false })
          setCallingLead(lead)
        }}
      />

      {/* Log Call Side Sheet */}
      <LogCallSheet
        lead={callingLead}
        open={callingLead !== null}
        onOpenChange={(open) => {
          if (!open) setCallingLead(null)
        }}
        onCallLogged={() => {}}
      />

      {/* Quick Pitch Dialog */}
      <QuickPitchDialog
        lead={pitchLead}
        open={pitchLead !== null}
        onOpenChange={(open) => {
          if (!open) setPitchLead(null)
        }}
      />
    </div>
  )
}
