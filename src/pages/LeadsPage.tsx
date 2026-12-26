import { PhoneCall, Plus, Search, UserCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LogCallSheet } from '@/components/calls/LogCallSheet'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { GlassSelect } from '@/components/ui/glass-select'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import { CountUpNumber } from '@/lib/motion'
import { cn } from '@/lib/utils'
import type { CallLog, Lead } from '@/types/app'

const TODAY_ISO = '2026-12-26'

export function LeadsPage() {
  const {
    activeWorkspace,
    workspaceLabels,
    stages,
    leads,
    reps,
    callLogs,
    getStage,
    getPlan,
    updateLead,
    setAddCollegeOpen,
    showToast,
  } = useApp()

  const [search, setSearch] = useState('')
  const [stageFilter, setStageFilter] = useState<string>('ALL')
  const [stateFilter, setStateFilter] = useState<string>('ALL')
  const [repFilter, setRepFilter] = useState<string>('ALL')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [bulkRep, setBulkRep] = useState<string>(reps[0]?.name ?? '')
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null)
  const [callingLead, setCallingLead] = useState<Lead | null>(null)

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

  const uniqueStates = useMemo(
    () => Array.from(new Set(leads.map((l) => l.state))).sort(),
    [leads]
  )

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase()
    return leads.filter((lead) => {
      if (stageFilter !== 'ALL' && String(lead.stage) !== stageFilter) return false
      if (stateFilter !== 'ALL' && lead.state !== stateFilter) return false
      if (repFilter !== 'ALL' && lead.rep !== repFilter) return false
      if (!q) return true
      return (
        lead.college.toLowerCase().includes(q) ||
        lead.city.toLowerCase().includes(q) ||
        lead.state.toLowerCase().includes(q) ||
        lead.contacts.some((c) => c.name.toLowerCase().includes(q)) ||
        lead.partner.toLowerCase().includes(q)
      )
    })
  }, [leads, search, stageFilter, stateFilter, repFilter])

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds])
  const allFilteredSelected =
    filteredLeads.length > 0 && filteredLeads.every((l) => selectedSet.has(l.id))

  const toggleAll = () => {
    if (allFilteredSelected) {
      setSelectedIds([])
    } else {
      setSelectedIds(filteredLeads.map((l) => l.id))
    }
  }

  const toggleOne = (leadId: string) => {
    setSelectedIds((prev) =>
      prev.includes(leadId) ? prev.filter((id) => id !== leadId) : [...prev, leadId]
    )
  }

  const handleBulkAssign = () => {
    const targetRep = bulkRep || reps[0]?.name
    if (!targetRep || selectedIds.length === 0) return

    for (const id of selectedIds) {
      updateLead(id, { rep: targetRep })
    }
    showToast({
      title: `Assigned ${selectedIds.length} ${workspaceLabels.entityPlural.toLowerCase()}`,
      description: `Owner updated to ${targetRep}.`,
    })
    setSelectedIds([])
  }

  return (
    <div className="space-y-4">
      {/* Transparent Header (like Pipeline) */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[12px] font-medium text-muted-foreground">
            {activeWorkspace.name} · Directory
          </p>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-foreground">
            {workspaceLabels.entityPlural}
          </h1>
        </div>
        <Button onClick={() => setAddCollegeOpen(true)}>
          <Plus size={16} strokeWidth={1.75} />
          {workspaceLabels.addEntityLabel}
        </Button>
      </div>

      {/* KPI Row: 1 Gradient Highlight Card + 2 Clean Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="brand-gradient rounded-[20px] p-5 text-white shadow-sm">
          <p className="text-[12px] font-medium text-white/80">
            Total {workspaceLabels.entityPlural.toLowerCase()}
          </p>
          <p className="mt-2 text-[32px] font-bold leading-none tabular-nums">
            <CountUpNumber value={leads.length} />
          </p>
          <p className="mt-2 text-[12px] text-white/80">In {activeWorkspace.name}</p>
        </div>
        <div className="rounded-[20px] border border-border bg-card p-5">
          <p className="text-[12px] font-medium text-muted-foreground">Filtered view</p>
          <p className="mt-2 text-[32px] font-bold leading-none text-foreground tabular-nums">
            {filteredLeads.length}
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">Matching current filters</p>
        </div>
        <div className="rounded-[20px] border border-border bg-card p-5">
          <p className="text-[12px] font-medium text-muted-foreground">Active reps</p>
          <p className="mt-2 text-[32px] font-bold leading-none text-foreground tabular-nums">
            {reps.length}
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">Available for bulk assign</p>
        </div>
      </div>

      {/* Search & Filters (36px high, 10px radius) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-border bg-card p-3.5 shadow-2xs">
        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <Search
            size={16}
            strokeWidth={1.5}
            className="absolute left-3 top-2.5 text-muted-foreground"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${workspaceLabels.entityPlural.toLowerCase()}, city, contact...`}
            className="h-9 w-full rounded-[10px] border border-input bg-muted/40 pl-9 pr-3 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <GlassSelect
            ariaLabel="Filter by stage"
            value={stageFilter}
            onValueChange={setStageFilter}
            options={[
              { value: 'ALL', label: 'All stages' },
              ...stages.map((s) => ({
                value: String(s.id),
                label: `${s.id}. ${s.label}`,
                dotColor: s.color,
              })),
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
            ariaLabel="Filter by rep"
            value={repFilter}
            onValueChange={setRepFilter}
            align="end"
            options={[
              { value: 'ALL', label: `All ${workspaceLabels.repLabel.toLowerCase()}s` },
              ...reps.map((r) => ({ value: r.name, label: r.name })),
            ]}
          />
        </div>
      </div>

      {/* Bulk Assign Strip */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-primary/20 bg-secondary/70 px-4 py-2.5 text-[13px]">
          <span className="font-semibold text-primary tabular-nums">
            {selectedIds.length} selected
          </span>
          <div className="flex items-center gap-2">
            <GlassSelect
              ariaLabel="Select rep for bulk assign"
              value={bulkRep}
              onValueChange={setBulkRep}
              align="end"
              options={reps.map((r) => ({ value: r.name, label: r.name }))}
            />
            <Button size="sm" onClick={handleBulkAssign}>
              <UserCheck size={15} strokeWidth={1.75} />
              Bulk assign
            </Button>
          </div>
        </div>
      )}

      {/* Searchable Table */}
      <div className="overflow-hidden rounded-[20px] border border-border bg-card shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-border bg-muted/60 text-[12px] font-medium text-muted-foreground">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all leads"
                    checked={allFilteredSelected}
                    onChange={toggleAll}
                    className="h-4 w-4 rounded border-input accent-primary cursor-pointer"
                  />
                </th>
                <th className="px-4 py-3 font-medium">{workspaceLabels.entitySingular}</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Stage</th>
                <th className="px-4 py-3 font-medium">{workspaceLabels.planLabel}</th>
                <th className="px-4 py-3 font-medium">{workspaceLabels.repLabel}</th>
                <th className="px-4 py-3 font-medium">Next callback</th>
                <th className="px-4 py-3 font-medium">Last call</th>
                <th className="px-4 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-[14px] text-muted-foreground">
                    No matching {workspaceLabels.entityPlural.toLowerCase()} found.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => {
                  const stage = getStage(lead.stage)
                  const plan = getPlan(lead.plan)
                  const lastCall = lastCallByLeadId.get(lead.id)
                  const isOverdue = lead.stage !== 8 && lead.nextCallback < TODAY_ISO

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
                      <td
                        className="px-4 py-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          aria-label={`Select ${lead.college}`}
                          checked={selectedSet.has(lead.id)}
                          onChange={() => toggleOne(lead.id)}
                          className="h-4 w-4 rounded border-input accent-primary cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-foreground">{lead.college}</p>
                        <p className="text-[12px] text-muted-foreground">
                          {lead.city}, {lead.state} · {lead.tier}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">
                          {lead.contacts[0]?.name ?? '—'}
                        </p>
                        <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                          {lead.maskedPhone}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary">{stage.label}</Badge>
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
                      <td
                        className={cn(
                          'px-4 py-3 font-medium tabular-nums',
                          isOverdue ? 'text-red-600' : 'text-foreground'
                        )}
                      >
                        {lead.nextCallback}
                      </td>
                      <td className="max-w-[180px] truncate px-4 py-3 text-muted-foreground">
                        {lastCall?.decision ?? 'No calls yet'}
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
                          Call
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
