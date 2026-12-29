import { ArrowDown, ArrowUp, ArrowUpDown, PhoneCall, Plus, Search, UserCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LogCallSheet } from '@/components/calls/LogCallSheet'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { GlassSelect } from '@/components/ui/glass-select'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import { Layers, Building, Globe, GraduationCap } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { CallLog, Lead } from '@/types/app'

const TODAY_ISO = '2026-12-26'

export function LeadsPage() {
  const { workspaceId } = useApp()
  return <LeadDirectory key={workspaceId} />
}

function LeadDirectory() {
  const {
    role,
    activeWorkspace,
    workspaceLabels,
    stages,
    plans,
    leads,
    reps,
    callLogs,
    getStage,
    getPlan,
    updateLead,
    setAddCollegeOpen,
    getPageFilter,
    setPageFilter,
    resetPageFilters,
    showToast,
  } = useApp()

  const [layout,setLayout] = useState('Cards')
  const [order,setOrder] = useState('Open first')
  const partner = getPageFilter('leads','partner','ALL')
  const defaultView = role === 'Associate' ? 'mine' : 'all'
  const savedView = getPageFilter('leads', 'view', defaultView)
  const search = getPageFilter('leads', 'search', '')
  const stageFilter = getPageFilter('leads', 'stage', 'ALL')
  const stateFilter = getPageFilter('leads', 'state', 'ALL')
  const repFilter = getPageFilter('leads', 'rep', 'ALL')

  const sort = getPageFilter('leads', 'callbackSort', 'none')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const changeFilter = (key: string, value: string) => {
    setSelectedIds([])
    setPageFilter('leads', key, value)
  }
  const resetFilters = () => {
    setSelectedIds([])
    resetPageFilters('leads')
  }
  const SortIcon = sort === 'asc' ? ArrowUp : sort === 'desc' ? ArrowDown : ArrowUpDown
  const setSavedView = (v: string) => changeFilter('view', v)
  const setSearch = (v: string) => changeFilter('search', v)
  const setStageFilter = (v: string) => changeFilter('stage', v)
  const setStateFilter = (v: string) => changeFilter('state', v)
  const setRepFilter = (v: string) => changeFilter('rep', v)

  const myRepName = reps.find((r) => r.role === 'Associate')?.name ?? reps[0]?.name ?? ''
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
    const matches = leads.filter((lead) => {
      if (savedView === 'mine' && lead.rep !== myRepName) return false
      if (savedView === 'today' && (lead.stage === 0 || lead.nextCallback !== TODAY_ISO)) return false
      if (savedView === 'overdue' && (lead.stage === 0 || lead.nextCallback >= TODAY_ISO))
        return false
      if (savedView === 'unassigned' && lead.rep !== 'Open Pool') return false
      if (savedView === 'hot' && !(lead.stage >= 4 && lead.stage <= 7)) return false
      if (stageFilter !== 'ALL' && String(lead.stage) !== stageFilter) return false
      if (stateFilter !== 'ALL' && lead.state !== stateFilter) return false
      if (repFilter !== 'ALL' && lead.rep !== repFilter) return false
      if (partner !== 'ALL' && lead.partner !== partner) return false
      if (!q) return true
      return (
        lead.college.toLowerCase().includes(q) ||
        lead.city.toLowerCase().includes(q) ||
        lead.state.toLowerCase().includes(q) ||
        lead.rep.toLowerCase().includes(q) ||
        lead.contacts.some((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)) ||
        lead.partner.toLowerCase().includes(q)
      )
    })
    if (sort === 'none') return matches
    const direction = sort === 'asc' ? 1 : -1
    return matches.sort((a, b) => direction * a.nextCallback.localeCompare(b.nextCallback))
  }, [sort, leads, savedView, myRepName, search, stageFilter, stateFilter, repFilter, partner])

  const cards = [...filteredLeads].sort((a,b)=>{
    if (order==='A–Z') return a.college.localeCompare(b.college)
    if (order==='Value') return getPlan(b.plan).priceInr-getPlan(a.plan).priceInr
    if (order==='Recent') return (lastCallByLeadId.get(b.id)?.dateTime || '').localeCompare(lastCallByLeadId.get(a.id)?.dateTime || '')
    return Number(b.stage>0 && b.stage<8)-Number(a.stage>0 && a.stage<8)
  })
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
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-foreground tabular-nums">
            {workspaceLabels.entityPlural} ({filteredLeads.length})
          </h1>
          <p className="text-[13px] text-muted-foreground">
            Search every {workspaceLabels.entitySingular.toLowerCase()}, switch saved views, or bulk-assign owners.
          </p>
        </div>
        <Button onClick={() => setAddCollegeOpen(true)}>
          <Plus size={16} strokeWidth={1.75} />
          {workspaceLabels.addEntityLabel}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {plans.map((plan,i)=>{
          const group=leads.filter(l=>l.plan===plan.id)
          const Icon=[Layers,Building,GraduationCap,Globe][i%4]
          return <div key={plan.id} className="glass rounded-xl p-4 flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-primary/15 p-3 text-primary"><Icon size={20}/></div>
            <div><p className="text-sm">{plan.name}</p>
              <p className="text-xl font-bold">{formatINR(group.length*plan.priceInr)}</p>
              <p className="crm-note">{group.length} {workspaceLabels.entityPlural.toLowerCase()}</p>
            </div>
          </div>
        })}
      </div>

      {/* Saved Views */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'mine', label: 'Mine' },
            { id: 'today', label: 'Due today' },
            { id: 'overdue', label: 'Overdue' },
            { id: 'unassigned', label: 'Unassigned' },
            { id: 'hot', label: 'Hot (#4–#7)' },
          ] as const
        ).map((view) => (
          <button
            key={view.id}
            aria-pressed={savedView === view.id}
            type="button"
            onClick={() => setSavedView(view.id)}
            className={cn(
              'h-8 rounded-[10px] border px-3 text-[12px] font-medium transition-colors cursor-pointer',
              savedView === view.id
                ? 'border-primary/25 bg-secondary text-primary'
                : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {view.label}
          </button>
        ))}
        {(partner !== 'ALL' || savedView !== defaultView || sort !== 'none' ||
          search ||
          stageFilter !== 'ALL' ||
          stateFilter !== 'ALL' ||
          repFilter !== 'ALL') && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-[12px] font-medium text-primary hover:underline px-2 cursor-pointer"
          >
            Reset filters
          </button>
        )}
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
            type="search"
            aria-label="Search by name, city, contact, email, partner or owner"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${workspaceLabels.entityPlural.toLowerCase()}, city, email, owner...`}
            className="h-9 w-full rounded-[10px] border border-input bg-muted/40 pl-9 pr-3 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <GlassSelect ariaLabel="Filter by partner" value={partner} onValueChange={v=>changeFilter('partner',v)}
            options={[{value:'ALL',label:'All partners'},...[...new Set(leads.map(l=>l.partner))].map(p=>({value:p,label:p}))]} />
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
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds([])}>Clear selection</Button>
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

      <div className="crm-row">
        <div className="flex items-center gap-2">
          {['Cards','List'].map(v=><Button key={v} size="sm" variant={layout===v?'default':'outline'} onClick={()=>setLayout(v)}>{v}</Button>)}
          <span className="crm-note">{filteredLeads.length} results</span>
        </div>
        {layout==='Cards' && <GlassSelect ariaLabel="Sort cards" value={order} onValueChange={setOrder}
          options={['Open first','Value','Recent','A–Z'].map(v=>({label:v,value:v}))}/>}
      </div>
      {layout==='Cards' ? <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {!cards.length && <p className="crm-note">No matches. Try changing your filters.</p>}
        {cards.map(lead=>{
          const call=lastCallByLeadId.get(lead.id)
          const plan=getPlan(lead.plan)
          return <article key={lead.id} className="glass rounded-xl p-4 space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center shrink-0 rounded-full bg-secondary text-primary text-sm font-bold">{lead.college.split(' ').slice(0,2).map(w=>w[0]).join('')}</span>
              <button onClick={()=>setDrawerLead(lead)} className="min-w-0 text-left hover:text-primary">
                <p className="truncate font-semibold text-sm" title={lead.college}>{lead.college}</p>
                <p className="truncate crm-note">{lead.city} · {plan.name}</p>
              </button>
              <input className="ml-auto accent-primary" type="checkbox" aria-label={'Select '+lead.college} checked={selectedSet.has(lead.id)} onChange={()=>toggleOne(lead.id)}/>
            </div>
            <div className="crm-row"><div><p className="crm-note">Annual value</p><p className="text-xl font-semibold">{formatINR(plan.priceInr)}</p></div>
              <Button size="icon" variant="secondary" aria-label={'Log call for '+lead.college} onClick={()=>setCallingLead(lead)}><PhoneCall/></Button>
            </div>
            <button onClick={()=>setDrawerLead(lead)} className="block w-full rounded-lg bg-white/5 hover:bg-white/10 p-3 text-left text-xs">
              <p className="text-primary">{call ? call.outcome+' · '+call.dateTime.slice(0,10) : 'No calls yet'}</p>
              <p className="mt-2 truncate">{call?.nextStep || 'Callback · '+lead.nextCallback}</p>
            </button>
            <div className="crm-row text-xs"><Badge variant="secondary">{getStage(lead.stage).label}</Badge><span>{lead.rep}</span></div>
          </article>
        })}
      </div> : (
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
                <th className="px-4 py-3 font-medium" aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : 'none'}>
                  <button type="button" className="flex cursor-pointer items-center gap-1 whitespace-nowrap hover:text-primary"
                    onClick={() => setPageFilter('leads', 'callbackSort', sort === 'none' ? 'asc' : sort === 'asc' ? 'desc' : 'none')}>
                    Next callback <SortIcon size={14} aria-hidden />
                  </button>
                </th>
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
                  const isOverdue = lead.stage !== 0 && lead.nextCallback < TODAY_ISO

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
                          isOverdue ? 'text-red-600 dark:text-rose-300' : 'text-foreground'
                        )}
                      >
                        {lead.nextCallback === TODAY_ISO ? 'Today' : lead.nextCallback}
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

      )}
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
