import { NextMeeting } from './MeetingsPage'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarClock,
  MoreHorizontal,
  PhoneCall,
  XCircle,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { LogCallSheet } from '@/components/calls/LogCallSheet'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import { LastCallOverviewPanel } from '@/components/today/LastCallOverviewPanel'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/state-cards'
import {
  GettingStartedChecklist,
  InfoTooltip,
  SinceLastVisitBanner,
} from '@/components/ux/UxHelpers'
import { useApp } from '@/context/AppContext'
import { MOCK_USER } from '@/data/mockData'
import {
  CALM_DURATION,
  CountUpNumber,
  calmTransition,
  todayRowVariants,
} from '@/lib/motion'
import { getLeadUrgencyReason } from '@/lib/uxAnalytics'
import { cn } from '@/lib/utils'
import type { CallLog, Lead, StageId } from '@/types/app'

type QueueTabId = 'overdue' | 'due-today' | 'upcoming' | 'stalled'

const TODAY_ISO = '2026-12-26'
const STALLED_CUTOFF_ISO = '2026-12-19'

const DUE_SLOTS = ['09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM', '04:45 PM']

function getDueTimeLabel(lead: Lead, indexHint: number): string {
  const slot = DUE_SLOTS[indexHint % DUE_SLOTS.length]
  if (lead.nextCallback === TODAY_ISO) {
    return `Today · ${slot}`
  }
  const date = new Date(`${lead.nextCallback}T00:00:00`)
  const datePart = date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  })
  return `${datePart} · ${slot}`
}

export function TodayPage() {
  const {
    role,
    workspaceId,
    activeWorkspace,
    workspaceLabels,
    leads,
    reps,
    callLogs,
    getStage,
    updateLead,
    updateLeadStage,
    dailyTarget,
    markChecklistStep,
    setTourOpen,
    getPageFilter,
    setPageFilter,
    isLoading,
    error,
    retryLoad,
  } = useApp()

  const defaultScope = role === 'Associate' ? 'mine' : 'all'
  const queueScope = getPageFilter('today', 'scope', defaultScope)
  const myRepName = reps.find((r) => r.role === 'Associate')?.name ?? reps[0]?.name ?? ''

  const [activeTab, setActiveTab] = useState<QueueTabId>('overdue')
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null)
  const [callingLead, setCallingLead] = useState<Lead | null>(null)
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null)
  const [dismissedIdsByWorkspace, setDismissedIdsByWorkspace] = useState<
    Record<string, string[]>
  >({})

  const dismissedSet = useMemo(
    () => new Set(dismissedIdsByWorkspace[workspaceId] ?? []),
    [dismissedIdsByWorkspace, workspaceId]
  )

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

  const tabBuckets = useMemo(() => {
    const activeLeads = leads
      .filter((lead) => lead.stage !== 0 && !dismissedSet.has(lead.id))
      .filter((lead) => queueScope !== 'mine' || lead.rep === myRepName)
      .sort((a, b) => a.nextCallback.localeCompare(b.nextCallback))

    const overdue: Lead[] = []
    const dueToday: Lead[] = []
    const upcoming: Lead[] = []
    const stalled: Lead[] = []

    for (const lead of activeLeads) {
      if (lead.nextCallback < TODAY_ISO) {
        overdue.push(lead)
      } else if (lead.nextCallback === TODAY_ISO) {
        dueToday.push(lead)
      } else {
        upcoming.push(lead)
      }

      const lastCall = lastCallByLeadId.get(lead.id)
      const lastCallDate = lastCall ? lastCall.dateTime.slice(0, 10) : null
      if (!lastCallDate || lastCallDate <= STALLED_CUTOFF_ISO) {
        stalled.push(lead)
      }
    }

    return {
      overdue,
      'due-today': dueToday,
      upcoming,
      stalled,
    }
  }, [leads, lastCallByLeadId, dismissedSet, queueScope, myRepName])

  const tabs: Array<{ id: QueueTabId; label: string; count: number }> = [
    { id: 'overdue', label: 'Overdue', count: tabBuckets.overdue.length },
    { id: 'due-today', label: 'Due today', count: tabBuckets['due-today'].length },
    { id: 'upcoming', label: 'Upcoming', count: tabBuckets.upcoming.length },
    { id: 'stalled', label: 'Stalled 7+ days', count: tabBuckets.stalled.length },
  ]

  const [focus,setFocus]=useState(false)
  const currentLeads = useMemo(()=>focus?tabBuckets[activeTab].slice(0,3):tabBuckets[activeTab],[focus,tabBuckets,activeTab])

  const selectedLead = useMemo(
    () => currentLeads.find((l) => l.id === selectedLeadId) ?? currentLeads[0] ?? null,
    [currentLeads, selectedLeadId]
  )

  const selectedLastCall = selectedLead
    ? (lastCallByLeadId.get(selectedLead.id) ?? null)
    : null

  const isMyQueue = queueScope === 'mine'
  const target = isMyQueue ? dailyTarget : dailyTarget * Math.max(1, reps.filter((rep) => rep.active).length)
  const todaysCalls = callLogs.filter((log) =>
    log.dateTime.slice(0, 10) === TODAY_ISO && (!isMyQueue || log.rep === myRepName)
  )
  const callsTodayCount=todaysCalls.length
  const progressPercent = Math.min(
    100,
    Math.round((callsTodayCount / target) * 100)
  )

  const advanceSelectionAndDismiss = (leadId: string) => {
    const idx = currentLeads.findIndex((l) => l.id === leadId)
    const nextLead =
      currentLeads[idx + 1] ?? (idx > 0 ? currentLeads[idx - 1] : null)

    setSelectedLeadId(nextLead ? nextLead.id : null)
    setDismissedIdsByWorkspace((prev) => ({
      ...prev,
      [workspaceId]: [...(prev[workspaceId] ?? []), leadId],
    }))
  }

  const handleCallLogged = (leadId: string) => {
    advanceSelectionAndDismiss(leadId)
  }

  const handleUndoCallLogged = (leadId: string) => {
    setDismissedIdsByWorkspace((prev) => ({
      ...prev,
      [workspaceId]: (prev[workspaceId] ?? []).filter((id) => id !== leadId),
    }))
    setSelectedLeadId(leadId)
  }

  const handleRescheduleTomorrow = (lead: Lead) => {
    updateLead(lead.id, { nextCallback: '2026-12-27' })
  }

  const handleAdvanceStage = (lead: Lead) => {
    const nextStage = Math.min(10, lead.stage + 1) as StageId
    updateLeadStage(lead.id, nextStage)
  }

  const handleMarkNotInterested = (lead: Lead) => {
    const idx = currentLeads.findIndex((l) => l.id === lead.id)
    const nextLead =
      currentLeads[idx + 1] ?? (idx > 0 ? currentLeads[idx - 1] : null)
    setSelectedLeadId(nextLead ? nextLead.id : null)
    updateLeadStage(lead.id, 0)
  }

  const next = tabBuckets.overdue[0] ?? tabBuckets['due-today'][0] ?? tabBuckets.upcoming[0]
  const firstName = (reps.find(rep => rep.role === role)?.name ?? MOCK_USER.name).split(' ')[0]

  return (
    <div className="space-y-4">
      {/* Transparent Header (like Pipeline) */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-[12px] font-medium text-muted-foreground">
            {activeWorkspace.name} · Daily call queue
          </p>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-foreground">
            Good afternoon, {firstName}
          </h1>
          <p className="text-[13px] text-muted-foreground">
            {tabBuckets.overdue.length > 0
              ? `Start with ${tabBuckets.overdue.length} overdue callbacks, then clear today's scheduled calls.`
              : 'Work through your prioritized callbacks from top to bottom.'}
          </p>
        </div>

        <div className="inline-flex rounded-[10px] border border-border bg-card p-0.5 text-[12px]">
          <button
            type="button"
            onClick={() => setPageFilter('today', 'scope', 'mine')}
            className={cn(
              'rounded-[8px] px-3 py-1 font-medium transition-colors cursor-pointer',
              queueScope === 'mine'
                ? 'bg-secondary text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            My queue
          </button>
          <button
            type="button"
            onClick={() => setPageFilter('today', 'scope', 'all')}
            className={cn(
              'rounded-[8px] px-3 py-1 font-medium transition-colors cursor-pointer',
              queueScope === 'all'
                ? 'bg-secondary text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            All team
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="glass rounded-xl p-5 space-y-3">
          <p className="crm-row text-sm text-primary"><span>Next callback</span>{next?.nextCallback}</p>
          {next ? <>
            <h2 className="font-bold text-xl">{next.college}</h2>
            <p className="crm-note">{next.contacts[0]?.name} · {next.maskedPhone}</p>
            <p className="crm-note">{lastCallByLeadId.get(next.id)?.nextStep || 'First contact'}</p>
            <div className="flex flex-wrap gap-2"><Button onClick={()=>setCallingLead(next)}><PhoneCall/>Log callback</Button>
              <Button variant="outline" onClick={()=>setDrawerLead(next)}>View details</Button>
              <Button variant="outline" aria-pressed={focus} onClick={()=>{
                if(!focus)setActiveTab(tabBuckets.overdue.length?'overdue':tabBuckets['due-today'].length?'due-today':'upcoming')
                setFocus(!focus)
              }}>{focus?'Show full queue':'Focus on 3 calls'}</Button></div>
          </> : <p>No callbacks left in this queue.</p>}
        </section>
        <div className="grid grid-cols-2 gap-3">
        <div className="brand-gradient rounded-[20px] p-5 text-white shadow-sm col-span-2">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-medium text-white/80">{isMyQueue ? 'My daily call target' : 'Team daily call target'}</p>
            <span className="text-[12px] font-semibold text-white/90 tabular-nums">
              <Link className="text-primary" to="/calls?today=1">Today’s recap · {progressPercent}%</Link>
            </span>
          </div>
          <p className="mt-2 text-[28px] font-bold leading-none tracking-tight tabular-nums">
            <CountUpNumber value={callsTodayCount} /> of {target} calls today
          </p>
          <p className="mt-2 text-xs text-muted-foreground">{todaysCalls.filter(c=>c.outcome!=='No answer').length} connected · {todaysCalls.filter(c=>c.outcome==='Demo agreed').length} demos agreed</p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/25">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={false}
              animate={{ width: `${progressPercent}%` }}
              transition={calmTransition(CALM_DURATION.base)}
            />
          </div>
        </div>

        <div className="rounded-[20px] border border-border bg-card p-5">
          <p className="text-[12px] font-medium text-muted-foreground">Overdue</p>
          <p className="mt-2 text-[32px] font-bold leading-none text-red-700 dark:text-rose-300 tabular-nums">
            <CountUpNumber value={tabBuckets.overdue.length} />
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">Needs immediate call</p>
        </div>

        <div className="rounded-[20px] border border-border bg-card p-5">
          <div className="flex items-center gap-1.5">
            <p className="text-[12px] font-medium text-muted-foreground">Stalled 7+ days</p>
            <InfoTooltip termKey="stalled" />
          </div>
          <p className="mt-2 text-[32px] font-bold leading-none text-foreground tabular-nums">
            <CountUpNumber value={tabBuckets.stalled.length} />
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">Needs re-engagement</p>
        </div>
      </div>

        </div>
      <VisitLog key={workspaceId}/>
      <NextMeeting/>
      {/* Queue Tabs (36px high, 10px radius) */}
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex h-9 items-center gap-2 rounded-[10px] border px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                isActive
                  ? 'border-primary/25 bg-secondary text-primary'
                  : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  'inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[12px] font-semibold tabular-nums',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {tab.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* 12-Column Bento Grid (16px gaps) */}
      {error ? (
        <ErrorState message={error} onRetry={retryLoad} />
      ) : isLoading ? (
        <LoadingState rows={5} />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Queue */}
          <section className="lg:col-span-7">
            <div className="overflow-hidden rounded-[20px] border border-border bg-card shadow-2xs">
              {currentLeads.length === 0 ? (
                <EmptyState
                  title="All caught up"
                  description={`No ${workspaceLabels.entityPlural.toLowerCase()} remaining in this tab.`}
                  actionLabel={
                    queueScope === 'mine'
                      ? 'Show all team leads'
                      : activeTab !== 'upcoming'
                        ? `View upcoming (${tabBuckets.upcoming.length})`
                        : undefined
                  }
                  onAction={
                    queueScope === 'mine'
                      ? () => setPageFilter('today', 'scope', 'all')
                      : activeTab !== 'upcoming'
                        ? () => setActiveTab('upcoming')
                        : undefined
                  }
                />
              ) : (
                <div className="divide-y divide-border">
                  <AnimatePresence initial={false}>
                    {currentLeads.map((lead, idx) => {
                      const isSelected = selectedLead?.id === lead.id
                      const stage = getStage(lead.stage)
                      const primaryContact = lead.contacts[0]
                      const lastCall = lastCallByLeadId.get(lead.id)
                      const reason = getLeadUrgencyReason(lead, callLogs)

                      return (
                        <motion.div
                          key={lead.id}
                          layout
                          variants={todayRowVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          onClick={() => setSelectedLeadId(lead.id)}
                          className={cn(
                            'flex items-center justify-between gap-4 px-5 py-4 transition-colors cursor-pointer overflow-hidden',
                            isSelected
                              ? 'bg-secondary/60'
                              : 'hover:bg-muted/60'
                          )}
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-[14px] font-semibold text-foreground">
                                {lead.college}
                              </p>
                              <Badge variant="secondary">{stage.label}</Badge>
                              <Badge
                                variant="outline"
                                className={cn(
                                  reason.tone === 'overdue' && 'border-red-500/30 text-red-700 dark:text-rose-300',
                                  reason.tone === 'stalled' && 'border-amber-500/30 text-amber-700 dark:text-amber-300'
                                )}
                              >
                                {reason.label}
                              </Badge>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12px] text-muted-foreground tabular-nums">
                              <span className="font-medium text-foreground/85">
                                {primaryContact?.name ?? 'Primary contact'}
                              </span>
                              <span>·</span>
                              <span
                                className={cn(
                                  activeTab === 'overdue' && 'text-red-700 dark:text-rose-300 font-medium'
                                )}
                              >
                                {getDueTimeLabel(lead, idx)}
                              </span>
                            </div>

                            <p className="truncate text-[12px] text-muted-foreground">
                              <span className="font-medium text-foreground/80">Last call:</span>{' '}
                              {lastCall?.decision ?? 'No calls yet'}
                            </p>
                          </div>

                          <div
                            className="flex shrink-0 items-center gap-1.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Button
                              size="sm"
                              onClick={() => {
                                markChecklistStep('madeCall')
                                setCallingLead(lead)
                              }}
                            >
                              <PhoneCall size={15} strokeWidth={1.75} />
                              Call
                            </Button>

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`More actions for ${lead.college}`}
                                  className="h-8 w-8"
                                >
                                  <MoreHorizontal size={18} strokeWidth={1.5} />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => handleRescheduleTomorrow(lead)}
                                >
                                  <CalendarClock
                                    size={16}
                                    strokeWidth={1.5}
                                    className="text-primary"
                                  />
                                  Reschedule tomorrow
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleAdvanceStage(lead)}
                                >
                                  <ArrowRight
                                    size={16}
                                    strokeWidth={1.5}
                                    className="text-primary"
                                  />
                                  Advance stage
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleMarkNotInterested(lead)}
                                  className="text-red-400 focus:bg-red-500/10 focus:text-red-400"
                                >
                                  <XCircle size={16} strokeWidth={1.5} />
                                  Mark not interested
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </motion.div>
                      )
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </section>

          {/* Right Panel: Selected Lead's Last Call Overview */}
          <section className="lg:col-span-5">
            <LastCallOverviewPanel
              lead={selectedLead}
              lastCall={selectedLastCall}
              onCallClick={(lead) => setCallingLead(lead)}
              onViewAllCalls={(lead) => setDrawerLead(lead)}
            />
          </section>
        </div>
      )}

      <GettingStartedChecklist onStartTour={() => setTourOpen(true)} />
      <SinceLastVisitBanner
        onSelectLead={(id) => {
          const found = leads.find((l) => l.id === id)
          if (found) setDrawerLead(found)
        }}
      />

      {/* Log Call Side Sheet */}
      <LogCallSheet
        lead={callingLead}
        open={callingLead !== null}
        onOpenChange={(open) => {
          if (!open) setCallingLead(null)
        }}
        onCallLogged={handleCallLogged}
        onUndoCallLogged={handleUndoCallLogged}
      />

      {/* 560px Lead Drawer */}
      <LeadDrawer
        lead={drawerLead}
        open={drawerLead !== null}
        onOpenChange={(open) => {
          if (!open) setDrawerLead(null)
        }}
        onLogCall={(lead) => {
          setDrawerLead(null)
          setCallingLead(lead)
        }}
      />
    </div>
  )
}

function VisitLog() {
  const {leads,workspaceId}=useApp()
  const key='crm-visits-'+workspaceId
  const [visits,setVisits]=useState<{lead:string,notes:string,done:boolean}[]>(()=>JSON.parse(sessionStorage.getItem(key)||'[]'))
  const [history,setHistory]=useState(false)
  const [logging,setLogging]=useState(false)
  const completed=visits.filter(v=>v.done).length
  function save(items:typeof visits) {
    sessionStorage.setItem(key,JSON.stringify(items))
    setVisits(items)
  }
  return <section className="glass rounded-xl p-5 space-y-3">
    <div className="crm-row">
      <div><h2 className="font-semibold">Field &amp; client visits</h2><p className="crm-note">Today · {completed} completed · {visits.length-completed} planned</p></div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={()=>setHistory(!history)}>History</Button>
        <Button onClick={()=>setLogging(!logging)}>{logging?'Cancel':'Log visit'}</Button>
      </div>
    </div>
    {logging && <form className="flex flex-wrap items-center gap-3 text-sm" onSubmit={e=>{
      e.preventDefault()
      const data=new FormData(e.currentTarget)
      save([...visits,{lead:String(data.get('lead')),notes:String(data.get('notes')),done:data.has('done')}])
      setLogging(false)
      setHistory(true)
    }}>
      <select className="crm-control" name="lead" required aria-label="Visit location"><option value="">Choose client</option>{leads.map(l=><option key={l.id}>{l.college}</option>)}</select>
      <input name="notes" className="crm-control flex-1" placeholder="Visit notes" required aria-label="Visit notes"/>
      <label><input type="checkbox" name="done"/> Completed</label><Button>Save visit</Button>
    </form>}
    {history && (!visits.length ? <p className="crm-note">No visits recorded today.</p> : visits.map((v,i)=>
      <div className="crm-row border-t border-border pt-3 text-sm" key={i}>
        <div>{v.lead}<p className="crm-note">{v.notes}</p></div>
        {v.done?'Completed':<Button size="sm" variant="outline" onClick={()=>save(visits.map((item,j)=>i===j?{...item,done:true}:item))}>Mark complete</Button>}
      </div>))}
  </section>
}
