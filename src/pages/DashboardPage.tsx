import {
  ChevronDown,
  ChevronUp,
  PhoneCall, ArrowUpRight, PhoneIncoming, CalendarDays, Headphones,
} from 'lucide-react'
import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogCallSheet } from '@/components/calls/LogCallSheet'
import { GradientDashboardView } from '@/components/dashboard/GradientDashboardView'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import { Button } from '@/components/ui/button'
import { ErrorState, LoadingState } from '@/components/ui/state-cards'
import { useApp } from '@/context/AppContext'
import { MOCK_USER } from '@/data/mockData'
import { formatINR } from '@/lib/format'
import {
  CALM_DURATION,
  CountUpNumber,
  calmTransition,
  cardRiseVariants,
  hoverLiftMotion,
  staggerContainerVariants,
} from '@/lib/motion'
import { getLastCallDateIso } from '@/lib/uxAnalytics'
import { cn } from '@/lib/utils'
import type { Lead } from '@/types/app'

const TODAY_ISO = '2026-12-26'
const STALLED_CUTOFF_ISO = '2026-12-19'
const MONTHLY_REVENUE_TARGET = 2500000

const DARK_STAGE_COLORS: Record<number, string> = {
  0: '#94A3B8',
  1: '#92D9FF',
  2: '#63B6FF',
  3: '#7798FF',
  4: '#A099FF',
  5: '#C493FF',
  6: '#EF98DF',
  7: '#FFBC75',
  8: '#4ADE80',
  9: '#34D399',
  10: '#10B981',
}

export function DashboardPage() {
  const {
    theme,
    role,
    setAddCollegeOpen,
    activeWorkspace,
    stages,
    plans,
    leads,
    reps,
    callLogs,
    dailyTarget,
    getPlan,
    setPageFilter,
    isLoading,
    error,
    retryLoad,
  } = useApp()

  const navigate = useNavigate()
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null)
  const [callingLead, setCallingLead] = useState<Lead | null>(null)
  const [moreInsightsOpen, setMoreInsightsOpen] = useState(false)
  const [days, setDays] = useState(30)
  const [calcOpen, setCalcOpen] = useState(false)

  const leadById = useMemo(() => {
    const map = new Map<string, Lead>()
    for (const lead of leads) map.set(lead.id, lead)
    return map
  }, [leads])

  // Active funnel excludes stage 0 (Not Interested)
  const funnelLeads = useMemo(
    () => leads.filter((l) => l.stage !== 0),
    [leads]
  )

  const teamDailyTarget = Math.max(1, reps.filter((rep) => rep.active).length) * dailyTarget
  const callsLoggedToday = useMemo(
    () => callLogs.filter((c) => c.dateTime.slice(0, 10) === TODAY_ISO).length,
    [callLogs]
  )

  // Section 2: 4 KPIs
  const kpis = useMemo(() => {
    const openLeads = funnelLeads.filter((l) => l.stage >= 1 && l.stage <= 7)
    const openPipeline = openLeads.reduce(
      (sum, l) => sum + getPlan(l.plan).priceInr,
      0
    )

    const signedLeads = funnelLeads.filter((l) => l.stage >= 8)
    const signedRevenue = signedLeads.reduce(
      (sum, l) => sum + getPlan(l.plan).priceInr,
      0
    )

    const overdueLeads = funnelLeads.filter((l) => l.nextCallback < TODAY_ISO)
    const dueTodayLeads = funnelLeads.filter((l) => l.nextCallback === TODAY_ISO)

    const stalledLeads = funnelLeads.filter((l) => {
      const lastCallIso = getLastCallDateIso(l.id, callLogs)
      const noRecentCall = !lastCallIso || lastCallIso <= STALLED_CUTOFF_ISO
      return noRecentCall
    })

    return {
      openCount: openLeads.length,
      openPipeline,
      signedCount: signedLeads.length,
      signedRevenue,
      overdueCount: overdueLeads.length,
      dueTodayCount: dueTodayLeads.length,
      callbacksDue: overdueLeads.length + dueTodayLeads.length,
      stalledCount: stalledLeads.length,
    }
  }, [funnelLeads, callLogs, getPlan])

  // Section 3: Urgent callbacks (first three)
  const urgentCallbacks = useMemo(() => {
    return funnelLeads
      .filter((l) => l.nextCallback <= TODAY_ISO)
      .sort((a, b) => a.nextCallback.localeCompare(b.nextCallback))
      .slice(0, 3)
  }, [funnelLeads])

  // Section 4: Signed & pilot value (6 months), Monthly target, Next up
  const trendData = useMemo(() => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const baseRev = [420000, 680000, 910000, 1140000, 1520000, kpis.signedRevenue]
    const prevPeriod = baseRev[4]
    const currentPeriod = baseRev[5]
    const maxRev = Math.max(...baseRev, 1)
    const deltaPct =
      prevPeriod > 0
        ? Math.round(((currentPeriod - prevPeriod) / prevPeriod) * 100)
        : null

    return {
      rows: months.map((m, i) => ({ month: m, value: baseRev[i] })),
      maxRev,
      deltaPct,
      prevPeriod,
      currentPeriod,
    }
  }, [kpis.signedRevenue])

  const targetMetrics = useMemo(() => {
    const remaining = Math.max(0, MONTHLY_REVENUE_TARGET - kpis.signedRevenue)
    const pct = Math.min(
      100,
      Math.round((kpis.signedRevenue / MONTHLY_REVENUE_TARGET) * 100)
    )
    const expectedPace = Math.round(MONTHLY_REVENUE_TARGET * (26 / 31))
    const diff = kpis.signedRevenue - expectedPace
    return {
      remaining,
      pct,
      aheadOrBehind:
        diff >= 0
          ? `${formatINR(diff)} ahead of pace`
          : `${formatINR(Math.abs(diff))} behind pace`,
      isAhead: diff >= 0,
    }
  }, [kpis.signedRevenue])

  const nextUpItems = useMemo(() => {
    const upcomingDemos = funnelLeads
      .filter((l) => l.stage === 5 && !l.demoCompleted && (l.demoStart || l.nextCallback) >= TODAY_ISO)
      .sort((a,b) => a.nextCallback.localeCompare(b.nextCallback))
      .slice(0, 2)
      .map((l) => ({ lead: l, kind: 'Demo' as const }))
    const upcomingCalls = funnelLeads
      .filter((l) => (l.stage !== 5 || l.demoCompleted) && l.nextCallback >= TODAY_ISO)
      .sort((a, b) => a.nextCallback.localeCompare(b.nextCallback))
      .slice(0, 3)
      .map((l) => ({ lead: l, kind: 'Call' as const }))
    return [...upcomingDemos, ...upcomingCalls].sort((a,b) => a.lead.nextCallback.localeCompare(b.lead.nextCallback)).slice(0, 4)
  }, [funnelLeads])

  // Section 5: Open leads by stage (1-7) + Pipeline health
  const openStageRows = useMemo(() => {
    const openStages = stages.filter((s) => s.id >= 1 && s.id <= 7)
    const rows = openStages.map((stage) => {
      const items = funnelLeads.filter((l) => l.stage === stage.id)
      const value = items.reduce((s, l) => s + getPlan(l.plan).priceInr, 0)
      return { stage, count: items.length, value }
    })
    const maxCount = Math.max(...rows.map((r) => r.count), 1)
    return { rows, maxCount }
  }, [stages, funnelLeads, getPlan])

  const pipelineHealth = useMemo(() => {
    const total = funnelLeads.length
    const verifiedContact = funnelLeads.filter(
      (l) => l.contacts.length > 0 && l.maskedPhone.trim().length > 0
    ).length
    const nextCallbackSet = funnelLeads.filter(
      (l) => l.nextCallback.trim().length > 0
    ).length
    const closingStages = funnelLeads.filter((l) => l.stage >= 6 && l.stage <= 7).length

    const reachedStage4OrLater = funnelLeads.filter((l) => l.stage >= 4).length
    const won = funnelLeads.filter((l) => l.stage >= 8).length
    const winRatePct =
      reachedStage4OrLater > 0
        ? Math.round((won / reachedStage4OrLater) * 100)
        : null

    return {
      total,
      verifiedContact,
      nextCallbackSet,
      closingStages,
      reachedStage4OrLater,
      won,
      winRatePct,
    }
  }, [funnelLeads])

  // Section 6: Collapsed More insights (plan, state, won deals)
  const moreInsights = useMemo(() => {
    const byPlan = plans.map((plan) => {
      const matching = funnelLeads.filter((l) => l.plan === plan.id)
      return {
        plan,
        count: matching.length,
        value: matching.length * plan.priceInr,
      }
    })

    const stateMap = new Map<string, { count: number; value: number }>()
    for (const l of funnelLeads) {
      const cur = stateMap.get(l.state) ?? { count: 0, value: 0 }
      cur.count += 1
      cur.value += getPlan(l.plan).priceInr
      stateMap.set(l.state, cur)
    }
    const byState = Array.from(stateMap.entries())
      .map(([state, stats]) => ({ state, ...stats }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)

    const wonDeals = funnelLeads.filter((l) => l.stage >= 8)

    return { byPlan, byState, wonDeals }
  }, [plans, funnelLeads, getPlan])

  // For Gradient theme view compatibility
  const gradientMonthlyData = useMemo(
    () =>
      trendData.rows.map((r) => ({
        month: r.month,
        claims: Math.max(1, Math.round(r.value / 150000)),
        rev: Math.round(r.value / 1000),
      })),
    [trendData]
  )

  if (error) return <ErrorState message={error} onRetry={retryLoad} />
  if (isLoading) return <LoadingState rows={6} />

  if (theme === 'gradient') {
    return (
      <>
        <GradientDashboardView
          workspaceName={activeWorkspace.name}
          workspaceLabels={activeWorkspace.labels}
          leads={leads}
          reps={reps}
          teamDailyTarget={teamDailyTarget}
          callsLoggedToday={callsLoggedToday}
          callLogs={callLogs}
          stages={stages}
          signedRevenue={kpis.signedRevenue}
          openPipelineValue={kpis.openPipeline}
          callbacksDueCount={kpis.callbacksDue}
          stalledCount={kpis.stalledCount}
          monthlyData={gradientMonthlyData}
          maxClaims={Math.max(...gradientMonthlyData.map((d) => d.claims), 1)}
          winRate={pipelineHealth.winRatePct ?? 0}
          onAddCollege={() => setAddCollegeOpen(true)}
          onOpenLead={(lead) => setDrawerLead(lead)}
        />
        <LeadDrawer
          lead={drawerLead ? (leadById.get(drawerLead.id) ?? drawerLead) : null}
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
      </>
    )
  }

  const start = new Date(TODAY_ISO)
  start.setUTCDate(start.getUTCDate() - days + 1)
  const since = start.toISOString().slice(0, 10)
  const activity = callLogs.filter(call => call.dateTime >= since && call.dateTime.slice(0,10) <= TODAY_ISO)
    .sort((a,b) => b.dateTime.localeCompare(a.dateTime))
  const metrics = [
    {label: 'Calls logged', count: activity.length, icon: PhoneCall},
    {label: 'Connected', count: activity.filter(c => c.outcome !== 'No answer').length, icon: Headphones},
    {label: 'Demos agreed', count: activity.filter(c => c.outcome === 'Demo agreed').length, icon: CalendarDays},
    {label: 'Callbacks requested', count: activity.filter(c => c.outcome === 'Call back').length, icon: PhoneIncoming},
  ]
  const firstName = (reps.find(rep => rep.role === role)?.name ?? MOCK_USER.name).split(' ')[0]

  return (
    <div className="space-y-4">
      {/* 1. Greeting with one summary line */}
      <div className="space-y-2 py-3">
        <p className="text-[12px] font-medium text-muted-foreground">
          Saturday, 26 December · {activeWorkspace.name}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold leading-tight tracking-tight text-foreground">
          Good afternoon, {firstName}
        </h1>
        <p className="text-[14px] text-muted-foreground tabular-nums">
          {callsLoggedToday} of {teamDailyTarget} team calls logged today. {kpis.overdueCount} callbacks overdue, {kpis.dueTodayCount} due by tonight.
        </p>
      </div>

      <section className="rounded-[20px] border border-border bg-card p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Callbacks <span className="ml-2 text-sm text-primary">{kpis.callbacksDue}</span></h2>
          <Button variant="secondary" size="sm" onClick={() => navigate('/today')}>Open Today <ArrowUpRight /></Button>
        </div>
        {!urgentCallbacks.length && <p className="text-sm text-muted-foreground">No callbacks due today.</p>}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {urgentCallbacks.map(lead => (
            <div key={lead.id} className="flex min-w-0 items-center gap-2 rounded-[14px] border border-white/5 bg-white/[.065] px-4 py-3 hover:bg-white/10">
              <button className="min-w-0 flex-1 cursor-pointer text-left" onClick={() => setDrawerLead(lead)}>
                <p className="text-xs font-medium text-primary">{lead.nextCallback < TODAY_ISO ? 'Overdue' : 'Today'} · {new Date(lead.nextCallback).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})}</p>
                <p className="my-1 truncate text-[15px] font-semibold">{lead.college}</p>
                <p className="truncate text-xs text-muted-foreground">{lead.contacts[0]?.name || lead.rep}</p>
              </button>
              <Button size="icon" variant="secondary" className="shrink-0 text-primary" aria-label={'Log call for ' + lead.college} onClick={() => setCallingLead(lead)}><PhoneCall /></Button>
            </div>
          ))}
        </div>
      </section>
      <section className="grid grid-cols-2 gap-y-4 rounded-[20px] border border-border bg-card py-5 lg:grid-cols-5">
        <div className="col-span-2 px-5 lg:col-span-1">
          <select aria-label="Call activity period" className="cursor-pointer rounded-full border border-border bg-surface px-3 py-2 text-sm" value={days} onChange={e => setDays(Number(e.target.value))}>
            {[1,7,30,90].map(n => <option key={n} value={n}>{n === 1 ? 'Today' : 'Last ' + n + ' days'}</option>)}
          </select>
          <p className="mt-1 pl-3 text-xs text-muted-foreground">Team activity</p>
        </div>
        {metrics.map(({label,count,icon: Icon}) => (
          <div key={label} className="border-l border-border px-5">
            <p className="flex items-center gap-2 text-[13px] text-muted-foreground"><Icon size={15} className="shrink-0 text-primary"/>{label}</p>
            <p className="text-2xl font-bold tabular-nums">{count}</p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="rounded-[20px] border border-border bg-card p-5 lg:col-span-7 flex flex-col space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-foreground">
                Signed & pilot value
              </h2>
              <p className="text-[12px] text-muted-foreground">
                Sample history · {trendData.deltaPct === null
                  ? 'Not enough prior data to compare'
                  : `${trendData.deltaPct >= 0 ? '+' : ''}${trendData.deltaPct}% vs previous month (${formatINR(trendData.prevPeriod)})`}
              </p>
            </div>
          </div>

          <p className="text-3xl font-bold tracking-tight">{formatINR(kpis.signedRevenue)}</p>
          <div className="flex h-48 flex-1 min-h-48 items-end justify-between gap-1 pt-2 xl:gap-3">
            {trendData.rows.map((row, idx) => {
              const pct = Math.max(10, Math.round((row.value / trendData.maxRev) * 100))
              const isCurrent = idx === trendData.rows.length - 1
              return (
                <div
                  key={row.month}
                  className="flex min-w-0 flex-1 flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                    <span className="hidden 2xl:inline">{formatINR(row.value)}</span>
                    <span className="2xl:hidden" title={formatINR(row.value)}>
                      {new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(row.value)}
                    </span>
                  </span>
                  <div className="relative flex w-full flex-1 items-end justify-center">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${pct}%` }}
                      transition={calmTransition(CALM_DURATION.slow)}
                      className={cn(
                        'w-8 max-w-full rounded-t-[10px]',
                        isCurrent ? 'bg-primary' : 'bg-primary/35'
                      )}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {row.month}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-border pt-4">
            {plans.map(plan => {
              const value = funnelLeads.filter(l => l.stage >= 8 && l.plan === plan.id).length * plan.priceInr
              return (
                <div key={plan.id} className="flex flex-wrap justify-between gap-1 rounded-lg bg-white/5 px-3 py-2 text-xs">
                  <span>{plan.name}</span>
                  <span className="font-semibold text-primary">{formatINR(value)}</span>
                </div>
              )
            })}
          </div>
        </section>

        <div className="lg:col-span-5 space-y-4">
          {/* Monthly target */}
          <section className="rounded-[20px] border border-border bg-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-foreground">
                Monthly target
              </h2>
              <span className="text-[13px] font-semibold text-foreground tabular-nums">
                {targetMetrics.pct}%
              </span>
            </div>
            <div className="h-10 w-full overflow-hidden rounded-md bg-muted" style={{maskImage:"repeating-linear-gradient(90deg,black 0 calc(4% - 3px), transparent calc(4% - 3px) 4%)"}}>
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${targetMetrics.pct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-muted-foreground tabular-nums">
                {formatINR(targetMetrics.remaining)} left of {formatINR(MONTHLY_REVENUE_TARGET)}
              </span>
              <span
                className={cn(
                  'font-medium tabular-nums',
                  targetMetrics.isAhead ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-300'
                )}
              >
                {targetMetrics.aheadOrBehind}
              </span>
            </div>
          </section>

          {/* Next up: demos and calls */}
          <section className="rounded-[20px] border border-border bg-card p-5 space-y-3">
            <h2 className="text-[16px] font-semibold text-foreground">Next up</h2>
            {nextUpItems.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">
                No upcoming demos or calls scheduled.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {nextUpItems.map(({ lead, kind }) => (
                  <button
                    key={lead.id}
                    type="button"
                    onClick={() => setDrawerLead(lead)}
                    className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:bg-muted/40 rounded-[8px] px-1 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-foreground">
                        {lead.college}
                      </p>
                      <p className="text-[12px] text-muted-foreground">
                        {kind} · {lead.rep}
                      </p>
                    </div>
                    <span className="shrink-0 text-[12px] font-medium text-muted-foreground tabular-nums">
                      {kind==='Demo' && lead.demoStart ? lead.demoStart.slice(0,10) : lead.nextCallback}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* 5. Open leads by stage & Pipeline health */}
      <section className="rounded-[20px] border border-border bg-card p-5">
        <div className="crm-row mb-4"><h2 className="font-semibold">Recent calls</h2><Button variant="outline" size="sm" onClick={()=>navigate('/calls')}>All calls</Button></div>
        {!activity.length && <p className="text-sm text-muted-foreground">No calls in this period.</p>}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {activity.slice(0,3).map(call => {
            const lead = leadById.get(call.leadId)
            return <button key={call.id} disabled={!lead} onClick={() => lead && setDrawerLead(lead)}
              className="min-w-0 cursor-pointer space-y-2 rounded-xl bg-white/5 p-4 text-left text-sm hover:bg-white/10">
              <p className="truncate text-xs text-muted-foreground">{call.rep} · {call.dateTime.slice(0,16).replace('T',' ')}</p>
              <p className="truncate font-semibold">{lead?.college ?? call.contact}</p>
              <p className="truncate text-primary">{call.outcome}</p>
              <p className="truncate text-muted-foreground">{call.nextStep || call.discussion}</p>
            </button>
          })}
        </div>
      </section>
      <h2 className="text-xl font-bold">Live pipeline</h2>
      {/* 2. Four KPIs: Open pipeline, Signed & pilot value, Callbacks due, Stalled leads */}
      <motion.section
        data-stagger=""
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <motion.button
          type="button"
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          onClick={() => navigate('/pipeline')}
          className="brand-gradient rounded-[20px] p-5 text-left text-white shadow-sm cursor-pointer"
        >
          <p className="text-[12px] font-medium text-white/80">Signed & pilot value</p>
          <p className="mt-2 text-[32px] font-bold leading-none tracking-tight tabular-nums">
            {kpis.signedCount > 0 ? (
              <CountUpNumber value={kpis.signedRevenue} format={formatINR} />
            ) : (
              '—'
            )}
          </p>
          <p className="mt-2.5 text-[12px] text-white/85">
            {kpis.signedCount} signed or in free pilot
          </p>
        </motion.button>

        <motion.button
          type="button"
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          onClick={() => navigate('/pipeline')}
          className="rounded-[20px] border border-border bg-card p-5 text-left cursor-pointer"
        >
          <p className="text-[12px] font-medium text-muted-foreground">Open pipeline</p>
          <p className="mt-2 text-[32px] font-bold leading-none tracking-tight text-foreground tabular-nums">
            {kpis.openCount > 0 ? (
              <CountUpNumber value={kpis.openPipeline} format={formatINR} />
            ) : (
              '—'
            )}
          </p>
          <p className="mt-2.5 text-[12px] text-muted-foreground">
            {kpis.openCount} active deals before signing
          </p>
        </motion.button>

        <motion.button
          type="button"
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          onClick={() => navigate('/today')}
          className="rounded-[20px] border border-border bg-card p-5 text-left cursor-pointer"
        >
          <p className="text-[12px] font-medium text-muted-foreground">Callbacks due</p>
          <p className="mt-2 text-[32px] font-bold leading-none tracking-tight text-foreground tabular-nums">
            {kpis.callbacksDue > 0 ? <CountUpNumber value={kpis.callbacksDue} /> : '—'}
          </p>
          <p
            className={cn(
              'mt-2.5 text-[12px] text-muted-foreground',
              kpis.overdueCount > 0 && 'text-red-700 dark:text-rose-300 font-medium'
            )}
          >
            {kpis.overdueCount > 0
              ? `${kpis.overdueCount} past due date`
              : 'All scheduled for today'}
          </p>
        </motion.button>

        <motion.button
          type="button"
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          onClick={() => {
            setPageFilter('leads', 'view', 'overdue')
            navigate('/leads')
          }}
          className="rounded-[20px] border border-border bg-card p-5 text-left cursor-pointer"
        >
          <p className="text-[12px] font-medium text-muted-foreground">Stalled leads</p>
          <p className="mt-2 text-[32px] font-bold leading-none tracking-tight text-foreground tabular-nums">
            {kpis.stalledCount > 0 ? <CountUpNumber value={kpis.stalledCount} /> : '—'}
          </p>
          <p
            className={cn(
              'mt-2.5 text-[12px] text-muted-foreground',
              kpis.stalledCount > 0 && 'text-amber-700 dark:text-amber-300 font-medium'
            )}
          >
            No call logged in 7+ days
          </p>
        </motion.button>
      </motion.section>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="rounded-[20px] border border-border bg-card p-5 lg:col-span-7 space-y-4">
          <h2 className="text-[16px] font-semibold text-foreground">
            Open leads by stage
          </h2>
          <div className="space-y-2.5">
            {openStageRows.rows.map(({ stage, count, value }) => {
              const widthPct =
                count > 0 ? Math.max(5, Math.round((count / openStageRows.maxCount) * 100)) : 0
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => {
                    setPageFilter('leads', 'stage', String(stage.id))
                    navigate('/leads')
                  }}
                  className="grid w-full grid-cols-12 items-center gap-3 rounded-[8px] px-1 py-1 text-left text-[12px] hover:bg-muted/50 cursor-pointer"
                >
                  <span className="col-span-4 truncate font-medium text-foreground">
                    {stage.label}
                  </span>
                  <div className="col-span-5 h-2.5 overflow-hidden rounded-full bg-muted">
                    {widthPct > 0 && (
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor:
                            theme === 'dark'
                              ? (DARK_STAGE_COLORS[stage.id] ?? '#92D9FF')
                              : stage.color,
                        }}
                      />
                    )}
                  </div>
                  <span className="col-span-3 text-right text-muted-foreground tabular-nums">
                    {count > 0 ? `${count} · ${formatINR(value)}` : '—'}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="rounded-[20px] border border-border bg-card p-5 lg:col-span-5 space-y-4">
          <h2 className="text-[16px] font-semibold text-foreground">
            Pipeline health
          </h2>
          <div className="divide-y divide-border text-[13px]">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-muted-foreground">Verified contact</span>
              <span className="font-semibold text-foreground tabular-nums">
                {pipelineHealth.total > 0
                  ? `${pipelineHealth.verifiedContact} of ${pipelineHealth.total}`
                  : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-muted-foreground">Next callback set</span>
              <span className="font-semibold text-foreground tabular-nums">
                {pipelineHealth.total > 0
                  ? `${pipelineHealth.nextCallbackSet} of ${pipelineHealth.total}`
                  : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-muted-foreground">In closing stages (#6–#7)</span>
              <span className="font-semibold text-foreground tabular-nums">
                {pipelineHealth.closingStages}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-muted-foreground">Win rate (stage 4+ to won)</span>
              <span className="font-semibold text-foreground tabular-nums">
                {pipelineHealth.winRatePct !== null
                  ? `${pipelineHealth.winRatePct}% (${pipelineHealth.won} / ${pipelineHealth.reachedStage4OrLater})`
                  : '—'}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* 6. Collapsed "More insights": plan, state, won deals */}
      <section className="rounded-[20px] border border-border bg-card overflow-hidden">
        <button
          type="button"
          onClick={() => setMoreInsightsOpen((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-4 text-left cursor-pointer hover:bg-muted/30"
        >
          <div>
            <h2 className="text-[16px] font-semibold text-foreground">
              More insights
            </h2>
            <p className="text-[12px] text-muted-foreground">
              Breakdown by plan, state, and won deals
            </p>
          </div>
          {moreInsightsOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {moreInsightsOpen && (
          <div className="grid grid-cols-1 gap-6 border-t border-border p-5 md:grid-cols-3">
            <div className="space-y-2">
              <h3 className="text-[13px] font-semibold text-foreground">By plan</h3>
              <div className="divide-y divide-border text-[12px]">
                {moreInsights.byPlan.map(({ plan, count, value }) => (
                  <div key={plan.id} className="flex items-center justify-between py-2">
                    <span className="text-muted-foreground">
                      {plan.name} ({count})
                    </span>
                    <span className="font-semibold text-foreground tabular-nums">
                      {count > 0 ? formatINR(value) : '—'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-[13px] font-semibold text-foreground">By state</h3>
              <div className="divide-y divide-border text-[12px]">
                {moreInsights.byState.map((item) => (
                  <div key={item.state} className="flex items-center justify-between py-2">
                    <span className="text-muted-foreground">
                      {item.state} ({item.count})
                    </span>
                    <span className="font-semibold text-foreground tabular-nums">
                      {formatINR(item.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-[13px] font-semibold text-foreground">
                Won deals ({moreInsights.wonDeals.length})
              </h3>
              <div className="divide-y divide-border text-[12px]">
                {moreInsights.wonDeals.length === 0 ? (
                  <p className="py-2 text-muted-foreground">No won deals yet.</p>
                ) : (
                  moreInsights.wonDeals.slice(0, 5).map((deal) => (
                    <button
                      key={deal.id}
                      type="button"
                      onClick={() => setDrawerLead(deal)}
                      className="flex w-full items-center justify-between py-2 text-left hover:underline cursor-pointer"
                    >
                      <span className="truncate pr-2 text-foreground">{deal.college}</span>
                      <span className="shrink-0 font-semibold text-foreground tabular-nums">
                        {formatINR(getPlan(deal.plan).priceInr)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* End with "How these numbers are calculated" */}
      <section className="rounded-[16px] border border-border bg-card/60 px-5 py-3.5">
        <button
          type="button"
          onClick={() => setCalcOpen((v) => !v)}
          className="flex w-full items-center justify-between text-[13px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <span>How these numbers are calculated</span>
          {calcOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {calcOpen && (
          <div className="mt-3 space-y-1.5 border-t border-border pt-3 text-[12px] text-muted-foreground leading-relaxed">
            <p>
              <span className="font-semibold text-foreground">Open pipeline:</span> Sum of plan values for active leads in stages 1 through 7 (excludes Not Interested).
            </p>
            <p>
              <span className="font-semibold text-foreground">Signed & pilot value:</span> Sum of plan values for leads in stages 8 through 10 (MOU Signed, Free Pilot Session, Final Stage).
            </p>
            <p>
              <span className="font-semibold text-foreground">Stalled leads:</span> Active leads with no logged call in the last 7 days.
            </p>
            <p>
              <span className="font-semibold text-foreground">Win rate:</span> Won deals (stages 8–10) divided by all active leads that reached stage 4 or later.
            </p>
          </div>
        )}
      </section>

      {/* 560px Lead Drawer */}
      <LeadDrawer
        lead={drawerLead ? (leadById.get(drawerLead.id) ?? drawerLead) : null}
        open={drawerLead !== null}
        onOpenChange={(open) => {
          if (!open) setDrawerLead(null)
        }}
        onLogCall={(lead) => {
          setDrawerLead(null)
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
    </div>
  )
}
