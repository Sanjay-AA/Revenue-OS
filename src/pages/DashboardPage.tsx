import { ArrowUpRight, Award, PhoneCall } from 'lucide-react'
import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogCallSheet } from '@/components/calls/LogCallSheet'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { GlassSelect } from '@/components/ui/glass-select'
import { ErrorState, LoadingState } from '@/components/ui/state-cards'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import {
  CALM_DURATION,
  CountUpNumber,
  calmTransition,
  cardRiseVariants,
  hoverLiftMotion,
  staggerContainerVariants,
} from '@/lib/motion'
import { cn } from '@/lib/utils'
import type { CallLog, Lead } from '@/types/app'

const TODAY_ISO = '2026-12-26'
const YESTERDAY_ISO = '2026-12-25'
const WEEK_START_ISO = '2026-12-20'
const STALLED_CUTOFF_ISO = '2026-12-19'
const REP_CALL_TARGET = 45

const STATE_COLORS = [
  '#2563EB',
  '#F59E0B',
  '#10B981',
  '#EC4899',
  '#8B5CF6',
  '#EF4444',
  '#06B6D4',
  '#64748B',
]

export function DashboardPage() {
  const {
    activeWorkspace,
    workspaceLabels,
    stages,
    plans,
    leads,
    reps,
    callLogs,
    getStage,
    getPlan,
    isLoading,
    error,
    retryLoad,
  } = useApp()

  const navigate = useNavigate()

  const [stateFilter, setStateFilter] = useState<string>('ALL')
  const [partnerFilter, setPartnerFilter] = useState<string>('ALL')
  const [trackerRange, setTrackerRange] = useState<'today' | 'yesterday' | '7d'>(
    'today'
  )
  const [hoveredState, setHoveredState] = useState<string | null>(null)
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null)
  const [callingLead, setCallingLead] = useState<Lead | null>(null)

  const uniqueStates = useMemo(
    () => Array.from(new Set(leads.map((l) => l.state))).sort(),
    [leads]
  )

  const uniquePartners = useMemo(
    () => Array.from(new Set(leads.map((l) => l.partner))).sort(),
    [leads]
  )

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (stateFilter !== 'ALL' && l.state !== stateFilter) return false
      if (partnerFilter !== 'ALL' && l.partner !== partnerFilter) return false
      return true
    })
  }, [leads, stateFilter, partnerFilter])

  const filteredLeadIds = useMemo(
    () => new Set(filteredLeads.map((l) => l.id)),
    [filteredLeads]
  )

  const filteredCallLogs = useMemo(
    () => callLogs.filter((c) => filteredLeadIds.has(c.leadId)),
    [callLogs, filteredLeadIds]
  )

  const leadById = useMemo(() => {
    const map = new Map<string, Lead>()
    for (const lead of leads) {
      map.set(lead.id, lead)
    }
    return map
  }, [leads])

  const lastCallByLeadId = useMemo(() => {
    const map = new Map<string, CallLog>()
    for (const log of filteredCallLogs) {
      const existing = map.get(log.leadId)
      if (!existing || log.dateTime > existing.dateTime) {
        map.set(log.leadId, log)
      }
    }
    return map
  }, [filteredCallLogs])

  // Exclude #8 Not Interested from active funnel maths
  const funnelLeads = useMemo(
    () => filteredLeads.filter((l) => l.stage !== 8),
    [filteredLeads]
  )

  // KPI Metrics
  const kpis = useMemo(() => {
    const signedLeads = funnelLeads.filter((l) => l.stage === 7)
    const signedRevenue = signedLeads.reduce(
      (sum, l) => sum + getPlan(l.plan).priceInr,
      0
    )

    const openLeads = funnelLeads.filter((l) => l.stage >= 1 && l.stage <= 6)
    const openPipeline = openLeads.reduce(
      (sum, l) => sum + getPlan(l.plan).priceInr,
      0
    )

    const overdueCount = funnelLeads.filter(
      (l) => l.nextCallback < TODAY_ISO
    ).length
    const dueTodayCount = funnelLeads.filter(
      (l) => l.nextCallback === TODAY_ISO
    ).length

    const stalledCount = funnelLeads.filter((l) => {
      const last = lastCallByLeadId.get(l.id)
      const lastDate = last ? last.dateTime.slice(0, 10) : null
      return !lastDate || lastDate <= STALLED_CUTOFF_ISO
    }).length

    return {
      signedCount: signedLeads.length,
      signedRevenue,
      openCount: openLeads.length,
      openPipeline,
      callbacksDue: overdueCount + dueTodayCount,
      overdueCount,
      dueTodayCount,
      stalledCount,
    }
  }, [funnelLeads, getPlan, lastCallByLeadId])

  // Lead Status by Stage (all 8 stages)
  const stageStats = useMemo(() => {
    const counts = stages.map((stage) => ({
      stage,
      count: filteredLeads.filter((l) => l.stage === stage.id).length,
    }))
    const maxCount = Math.max(1, ...counts.map((c) => c.count))
    return { counts, maxCount }
  }, [stages, filteredLeads])

  // Pipeline by Plan
  const planStats = useMemo(() => {
    const items = plans.map((plan) => {
      const matching = funnelLeads.filter((l) => l.plan === plan.id)
      const value = matching.reduce((sum) => sum + plan.priceInr, 0)
      return { plan, count: matching.length, value }
    })
    const maxVal = Math.max(1, ...items.map((i) => i.value))
    return { items, maxVal }
  }, [plans, funnelLeads])

  // Leads by State (Donut)
  const stateBreakdown = useMemo(() => {
    const map = new Map<string, number>()
    for (const l of filteredLeads) {
      map.set(l.state, (map.get(l.state) ?? 0) + 1)
    }
    const entries = Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([state, count], idx) => ({
        state,
        count,
        color: STATE_COLORS[idx % STATE_COLORS.length],
      }))

    const total = filteredLeads.length
    const circumference = 2 * Math.PI * 52
    let offset = 0
    const segments = entries.map((item) => {
      const pct = total > 0 ? item.count / total : 0
      const dash = pct * circumference
      const seg = {
        ...item,
        dashArray: `${dash} ${circumference - dash}`,
        dashOffset: -offset,
      }
      offset += dash
      return seg
    })

    return { total, segments, circumference }
  }, [filteredLeads])

  // Conversion Velocity
  const velocityRows = useMemo(() => {
    const total = filteredLeads.length
    const activeTotal = funnelLeads.length
    const wonCount = funnelLeads.filter((l) => l.stage === 7).length
    const winRate = activeTotal > 0 ? Math.round((wonCount / activeTotal) * 100) : 0

    const rows = stages.map((stage) => {
      const count = filteredLeads.filter((l) => l.stage === stage.id).length
      const pct = total > 0 ? Math.round((count / total) * 100) : 0
      return { stage, count, pct }
    })

    return { rows, winRate, hasData: total > 0 }
  }, [stages, filteredLeads, funnelLeads])

  // Rep Leaderboard
  const leaderboard = useMemo(() => {
    return reps
      .map((rep) => {
        const repLeads = filteredLeads.filter((l) => l.rep === rep.name)
        const wonLeads = repLeads.filter((l) => l.stage === 7)
        const wonRevenue = wonLeads.reduce(
          (sum, l) => sum + getPlan(l.plan).priceInr,
          0
        )
        return {
          rep,
          totalLeads: repLeads.length,
          wonCount: wonLeads.length,
          wonRevenue,
        }
      })
      .sort((a, b) => b.wonRevenue - a.wonRevenue || b.totalLeads - a.totalLeads)
  }, [reps, filteredLeads, getPlan])

  // Claim & Revenue Analytics (6-month mock trend scaled by filteredLeads)
  const monthlyAnalytics = useMemo(() => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const factor = filteredLeads.length / Math.max(1, leads.length)
    const raw = [
      { claims: 5, rev: 750000 },
      { claims: 8, rev: 1250000 },
      { claims: 6, rev: 999990 },
      { claims: 10, rev: 1750000 },
      { claims: 12, rev: 2250000 },
      { claims: 14, rev: kpis.signedRevenue || 1800000 },
    ]
    const data = months.map((month, idx) => ({
      month,
      claims: Math.round(raw[idx].claims * factor),
      rev: Math.round(raw[idx].rev * factor),
    }))
    const maxClaims = Math.max(1, ...data.map((d) => d.claims))
    const maxRev = Math.max(1, ...data.map((d) => d.rev))
    return { data, maxClaims, maxRev }
  }, [filteredLeads.length, leads.length, kpis.signedRevenue])

  // Urgent Callback Alarms / Hot Deals
  const urgentAlarms = useMemo(() => {
    return funnelLeads
      .filter((l) => l.nextCallback <= TODAY_ISO)
      .sort((a, b) => (a.nextCallback < b.nextCallback ? -1 : 1))
      .slice(0, 6)
  }, [funnelLeads])

  // Daily Rep Call & Activity Tracker
  const trackerLogs = useMemo(() => {
    return [...filteredCallLogs]
      .filter((log) => {
        const d = log.dateTime.slice(0, 10)
        if (trackerRange === 'today') return d === TODAY_ISO
        if (trackerRange === 'yesterday') return d === YESTERDAY_ISO
        return d >= WEEK_START_ISO
      })
      .sort((a, b) => (a.dateTime < b.dateTime ? 1 : -1))
  }, [filteredCallLogs, trackerRange])

  const trackerMetrics = useMemo(() => {
    const total = trackerLogs.length
    const connected = trackerLogs.filter(
      (l) => l.outcome === 'Connected' || l.outcome === 'Demo agreed'
    ).length
    const demos = trackerLogs.filter((l) => l.outcome === 'Demo agreed').length
    const connectRate = total > 0 ? Math.round((connected / total) * 100) : 0

    const byRep = reps.map((rep) => {
      const repLogs = trackerLogs.filter((l) => l.rep === rep.name)
      const repConn = repLogs.filter(
        (l) => l.outcome === 'Connected' || l.outcome === 'Demo agreed'
      ).length
      const repDnp = repLogs.filter((l) => l.outcome === 'No answer').length
      const repDemos = repLogs.filter((l) => l.outcome === 'Demo agreed').length
      const rate =
        repLogs.length > 0 ? Math.round((repConn / repLogs.length) * 100) : 0
      return {
        rep,
        logged: repLogs.length,
        connected: repConn,
        dnp: repDnp,
        demos: repDemos,
        rate,
      }
    })

    return { total, connected, demos, connectRate, byRep }
  }, [trackerLogs, reps])

  if (error) return <ErrorState message={error} onRetry={retryLoad} />
  if (isLoading) return <LoadingState rows={6} />

  return (
    <div className="space-y-4">
      {/* Transparent Header + State & Partner Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-medium text-muted-foreground">
            {activeWorkspace.name} · Higher-Ed Pipeline
          </p>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-foreground">
            Revenue &amp; Funnel Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <GlassSelect
            ariaLabel="Filter dashboard by state"
            value={stateFilter}
            onValueChange={setStateFilter}
            options={[
              { value: 'ALL', label: 'All States' },
              ...uniqueStates.map((st) => ({ value: st, label: st })),
            ]}
          />

          <GlassSelect
            ariaLabel="Filter dashboard by partner"
            value={partnerFilter}
            onValueChange={setPartnerFilter}
            align="end"
            options={[
              { value: 'ALL', label: 'All Partners' },
              ...uniquePartners.map((p) => ({ value: p, label: p })),
            ]}
          />
        </div>
      </div>

      {/* Row 1: 4 KPI Cards (Signed MOU Revenue gradient + 3 glass cards) */}
      <motion.section
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <motion.div
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          className="brand-gradient rounded-[20px] p-5 text-white shadow-sm"
        >
          <p className="text-[12px] font-medium text-white/80">
            Signed MOU Revenue
          </p>
          <p className="mt-2 text-[32px] font-bold leading-none tracking-tight tabular-nums">
            {kpis.signedCount > 0 ? (
              <CountUpNumber value={kpis.signedRevenue} format={formatINR} />
            ) : (
              '—'
            )}
          </p>
          <p className="mt-2.5 text-[12px] text-white/80 tabular-nums">
            {kpis.signedCount > 0
              ? `${kpis.signedCount} closed / pilot live (#7)`
              : '0 closed deals'}
          </p>
        </motion.div>

        <motion.div
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          className="rounded-[20px] border border-border bg-card p-5"
        >
          <p className="text-[12px] font-medium text-muted-foreground">
            Open Pipeline
          </p>
          <p className="mt-2 text-[32px] font-bold leading-none tracking-tight text-foreground tabular-nums">
            {kpis.openCount > 0 ? (
              <CountUpNumber value={kpis.openPipeline} format={formatINR} />
            ) : (
              '—'
            )}
          </p>
          <p className="mt-2.5 text-[12px] text-muted-foreground tabular-nums">
            {kpis.openCount > 0
              ? `${kpis.openCount} active (#1–#6)`
              : 'No open pipeline'}
          </p>
        </motion.div>

        <motion.div
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          className="rounded-[20px] border border-border bg-card p-5"
        >
          <p className="text-[12px] font-medium text-muted-foreground">
            Callbacks Due
          </p>
          <p className="mt-2 text-[32px] font-bold leading-none tracking-tight text-foreground tabular-nums">
            {kpis.callbacksDue > 0 ? <CountUpNumber value={kpis.callbacksDue} /> : '—'}
          </p>
          <p className="mt-2.5 text-[12px] text-muted-foreground tabular-nums">
            {kpis.callbacksDue > 0
              ? `${kpis.overdueCount} overdue · ${kpis.dueTodayCount} today`
              : 'Today and overdue'}
          </p>
        </motion.div>

        <motion.div
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          className="rounded-[20px] border border-border bg-card p-5"
        >
          <p className="text-[12px] font-medium text-muted-foreground">
            Stalled Leads
          </p>
          <p className="mt-2 text-[32px] font-bold leading-none tracking-tight text-foreground tabular-nums">
            {kpis.stalledCount > 0 ? <CountUpNumber value={kpis.stalledCount} /> : '—'}
          </p>
          <p className="mt-2.5 text-[12px] text-muted-foreground">
            {kpis.stalledCount > 0 ? '7+ days inactive' : 'All active leads touched'}
          </p>
        </motion.div>
      </motion.section>

      {/* Row 2: Lead Status by Stage + Pipeline by Plan */}
      <motion.div
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <motion.section
          variants={cardRiseVariants}
          className="rounded-[20px] border border-border bg-card p-5 lg:col-span-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-foreground">
              Lead Status by Stage
            </h2>
            <span className="text-[12px] text-muted-foreground tabular-nums">
              {filteredLeads.length} total
            </span>
          </div>

          <div className="space-y-2.5">
            {stageStats.counts.map(({ stage, count }) => {
              const widthPct =
                count > 0 ? Math.max(5, Math.round((count / stageStats.maxCount) * 100)) : 0
              return (
                <div key={stage.id} className="grid grid-cols-12 items-center gap-3 text-[12px]">
                  <span className="col-span-4 truncate font-medium text-foreground/85">
                    {stage.label}
                  </span>
                  <div className="col-span-7 h-3 overflow-hidden rounded-full bg-muted">
                    {widthPct > 0 && (
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${widthPct}%` }}
                        transition={calmTransition(CALM_DURATION.slow)}
                        className="h-full rounded-full"
                        style={{ backgroundColor: stage.color }}
                      />
                    )}
                  </div>
                  <span className="col-span-1 text-right font-semibold text-foreground tabular-nums">
                    {count > 0 ? count : '—'}
                  </span>
                </div>
              )
            })}
          </div>
        </motion.section>

        <motion.section
          variants={cardRiseVariants}
          className="rounded-[20px] border border-border bg-card p-5 lg:col-span-6 flex flex-col justify-between space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-foreground">
              Pipeline by Plan
            </h2>
            <span className="text-[12px] text-muted-foreground">
              Excl. Not Interested
            </span>
          </div>

          <div className="flex h-52 items-end justify-around gap-4 pt-4">
            {planStats.items.map(({ plan, count, value }) => {
              const heightPct =
                value > 0 ? Math.max(10, Math.round((value / planStats.maxVal) * 100)) : 4
              return (
                <div
                  key={plan.id}
                  className="flex flex-1 flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="text-[11px] font-semibold text-foreground tabular-nums">
                    {count > 0 ? formatINR(value) : '—'}
                  </span>
                  <div className="relative flex w-full flex-1 items-end justify-center">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${heightPct}%` }}
                      transition={calmTransition(CALM_DURATION.slow)}
                      className={cn(
                        'w-10 rounded-t-[10px]',
                        plan.isDefault ? 'bg-primary' : 'bg-emerald-500/80'
                      )}
                    />
                  </div>
                  <span className="truncate text-center text-[11px] font-medium text-muted-foreground">
                    {plan.name}
                  </span>
                </div>
              )
            })}
          </div>
        </motion.section>
      </motion.div>

      {/* Row 3: Leads by State (Donut) + Conversion Velocity */}
      <motion.div
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <motion.section
          variants={cardRiseVariants}
          className="rounded-[20px] border border-border bg-card p-5 lg:col-span-5 flex flex-col justify-between space-y-4"
        >
          <h2 className="text-[16px] font-semibold text-foreground">
            Leads by State
          </h2>

          {stateBreakdown.total === 0 ? (
            <p className="py-12 text-center text-[13px] text-muted-foreground">—</p>
          ) : (
            <>
              <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
                <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                  {stateBreakdown.segments.map((seg) => (
                    <circle
                      key={seg.state}
                      cx="70"
                      cy="70"
                      r="52"
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth={hoveredState === seg.state ? 20 : 16}
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      className="transition-all duration-150 cursor-pointer"
                      onMouseEnter={() => setHoveredState(seg.state)}
                      onMouseLeave={() => setHoveredState(null)}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span className="text-[28px] font-bold leading-none text-foreground tabular-nums">
                    {hoveredState
                      ? (stateBreakdown.segments.find((s) => s.state === hoveredState)
                          ?.count ?? stateBreakdown.total)
                      : stateBreakdown.total}
                  </span>
                  <span className="mt-1 text-[11px] text-muted-foreground">
                    {hoveredState ?? 'total leads'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px]">
                {stateBreakdown.segments.map((seg) => (
                  <button
                    key={seg.state}
                    type="button"
                    onMouseEnter={() => setHoveredState(seg.state)}
                    onMouseLeave={() => setHoveredState(null)}
                    className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span>{seg.state}</span>
                    <span className="font-semibold text-foreground tabular-nums">
                      ({seg.count})
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </motion.section>

        <motion.section
          variants={cardRiseVariants}
          className="rounded-[20px] border border-border bg-card p-5 lg:col-span-7 flex flex-col justify-between space-y-4"
        >
          <h2 className="text-[16px] font-semibold text-foreground">
            Conversion Velocity
          </h2>

          <div className="space-y-2.5">
            {velocityRows.rows.map(({ stage, count, pct }) => (
              <div key={stage.id} className="space-y-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium text-foreground">
                    {stage.id}. {stage.label}
                  </span>
                  <span className="font-semibold text-muted-foreground tabular-nums">
                    {velocityRows.hasData ? `${count} · ${pct}%` : '—'}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={calmTransition(CALM_DURATION.slow)}
                    className="h-full rounded-full"
                    style={{ backgroundColor: stage.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-[12px] border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-[13px]">
            <span className="font-semibold text-emerald-700 dark:text-emerald-300">
              Win rate (#7 Closed / Pilot Live)
            </span>
            <span className="text-[15px] font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
              {velocityRows.hasData ? `${velocityRows.winRate}%` : '—'}
            </span>
          </div>
        </motion.section>
      </motion.div>

      {/* Row 4: Rep Leaderboard + Claim & Revenue Analytics */}
      <motion.div
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <motion.section
          variants={cardRiseVariants}
          className="rounded-[20px] border border-border bg-card p-5 lg:col-span-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-foreground">
              Rep Leaderboard
            </h2>
            <Award size={18} strokeWidth={1.5} className="text-amber-500" />
          </div>

          <div className="divide-y divide-border">
            {leaderboard.map((item, idx) => (
              <div
                key={item.rep.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-4 text-[12px] font-semibold text-muted-foreground tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-[12px] font-bold text-primary">
                    {item.rep.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-foreground">
                      {item.rep.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground tabular-nums">
                      {item.totalLeads} leads · {item.wonCount} won
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-[13px] font-bold text-foreground tabular-nums">
                  {item.wonRevenue > 0 ? formatINR(item.wonRevenue) : '—'}
                </span>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section
          variants={cardRiseVariants}
          className="rounded-[20px] border border-border bg-card p-5 lg:col-span-7 flex flex-col justify-between space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-foreground">
              Claim &amp; Revenue Analytics
            </h2>
            <span className="text-[11px] text-muted-foreground">
              Last 6 months · bars: leads claimed · line: value
            </span>
          </div>

          <div className="relative h-44 pt-4">
            <div className="flex h-full items-end justify-between gap-4">
              {monthlyAnalytics.data.map((d) => {
                const barPct = Math.max(
                  8,
                  Math.round((d.claims / monthlyAnalytics.maxClaims) * 100)
                )
                return (
                  <div
                    key={d.month}
                    className="flex flex-1 flex-col items-center gap-2 h-full justify-end"
                  >
                    <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                      {d.claims}
                    </span>
                    <div className="relative flex w-full flex-1 items-end justify-center">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${barPct}%` }}
                        transition={calmTransition(CALM_DURATION.slow)}
                        className="w-6 rounded-t-[8px] bg-primary/75"
                      />
                    </div>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {d.month}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </motion.section>
      </motion.div>

      {/* Row 5: Urgent Callback Alarms / Hot Deals */}
      <section className="rounded-[20px] border border-border bg-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2 className="text-[16px] font-semibold text-foreground">
              Urgent Callback Alarms / Hot Deals
            </h2>
            <p className="text-[12px] text-muted-foreground">
              Call these first · sorted by callback due date
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate('/pipeline')}
          >
            Open pipeline
            <ArrowUpRight size={14} strokeWidth={1.5} />
          </Button>
        </div>

        {urgentAlarms.length === 0 ? (
          <div className="p-8 text-center text-[13px] text-muted-foreground">—</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-border bg-muted/40 text-[11px] font-semibold text-muted-foreground uppercase">
                <tr>
                  <th className="px-5 py-2.5">{workspaceLabels.entitySingular}</th>
                  <th className="px-4 py-2.5">Stage</th>
                  <th className="px-4 py-2.5">Rep</th>
                  <th className="px-4 py-2.5">Alarm</th>
                  <th className="px-5 py-2.5 text-right">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {urgentAlarms.map((lead) => {
                  const stage = getStage(lead.stage)
                  const plan = getPlan(lead.plan)
                  const isOverdue = lead.nextCallback < TODAY_ISO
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
                      className="transition-colors hover:bg-muted/50 focus:bg-muted/60 focus:outline-none cursor-pointer"
                    >
                      <td className="px-5 py-3">
                        <p className="font-semibold text-foreground">{lead.college}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {lead.city}, {lead.state}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary">
                          #{stage.id} {stage.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{lead.rep}</td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums',
                            isOverdue
                              ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          )}
                        >
                          {isOverdue ? `Overdue ${lead.nextCallback}` : `Due ${lead.nextCallback}`}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right font-semibold text-foreground tabular-nums">
                        {formatINR(plan.priceInr)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Row 6: Daily Rep Call & Activity Tracker */}
      <section className="rounded-[20px] border border-border bg-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <PhoneCall size={18} strokeWidth={1.5} className="text-primary" />
            <div>
              <h2 className="text-[16px] font-semibold text-foreground">
                Daily Rep Call &amp; Activity Tracker
              </h2>
              <p className="text-[12px] text-muted-foreground">
                Audit daily call volume, connected conversations, and demos (Target: {REP_CALL_TARGET}/day)
              </p>
            </div>
          </div>

          <div className="inline-flex h-9 rounded-[10px] border border-border bg-muted p-0.5">
            {(
              [
                { id: 'today', label: 'Today' },
                { id: 'yesterday', label: 'Yesterday' },
                { id: '7d', label: 'Last 7 Days' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTrackerRange(opt.id)}
                className={cn(
                  'rounded-[8px] px-3 text-[12px] font-semibold transition-colors cursor-pointer',
                  trackerRange === opt.id
                    ? 'bg-card text-foreground shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tracker Summary Strip */}
        <div className="grid grid-cols-2 gap-4 border-b border-border px-5 py-4 sm:grid-cols-4">
          <div>
            <p className="text-[22px] font-bold text-foreground tabular-nums">
              {trackerMetrics.total}
            </p>
            <p className="text-[12px] text-muted-foreground">Total Calls Logged</p>
          </div>
          <div>
            <p className="text-[22px] font-bold text-emerald-600 tabular-nums">
              {trackerMetrics.connected}
            </p>
            <p className="text-[12px] text-muted-foreground">Connected Calls</p>
          </div>
          <div>
            <p className="text-[22px] font-bold text-amber-600 tabular-nums">
              {trackerMetrics.total > 0 ? `${trackerMetrics.connectRate}%` : '—'}
            </p>
            <p className="text-[12px] text-muted-foreground">Connection Rate</p>
          </div>
          <div>
            <p className="text-[22px] font-bold text-primary tabular-nums">
              {trackerMetrics.demos}
            </p>
            <p className="text-[12px] text-muted-foreground">Demos Scheduled</p>
          </div>
        </div>

        {/* Rep Breakdown */}
        <div className="overflow-x-auto border-b border-border">
          <table className="w-full text-left text-[12px]">
            <thead className="border-b border-border bg-muted/40 text-[11px] font-semibold text-muted-foreground uppercase">
              <tr>
                <th className="px-5 py-2.5">Sales Rep</th>
                <th className="px-4 py-2.5">Calls Logged</th>
                <th className="px-4 py-2.5">Connected</th>
                <th className="px-4 py-2.5">DNP / Busy</th>
                <th className="px-4 py-2.5">Demos</th>
                <th className="px-5 py-2.5 text-right">Connect %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {trackerMetrics.byRep.map((row) => (
                <tr key={row.rep.id}>
                  <td className="px-5 py-2.5 font-semibold text-foreground">
                    {row.rep.name}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums font-medium">
                    {row.logged}
                  </td>
                  <td className="px-4 py-2.5 text-emerald-600 font-semibold tabular-nums">
                    {row.connected}
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground tabular-nums">
                    {row.dnp}
                  </td>
                  <td className="px-4 py-2.5 text-primary font-semibold tabular-nums">
                    {row.demos}
                  </td>
                  <td className="px-5 py-2.5 text-right font-semibold tabular-nums">
                    {row.logged > 0 ? `${row.rate}%` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Timestamped Call Log */}
        <div className="p-5 space-y-2.5">
          <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Timestamped Call Log ({trackerLogs.length})
          </p>
          {trackerLogs.length === 0 ? (
            <p className="py-4 text-center text-[13px] text-muted-foreground">—</p>
          ) : (
            <div className="divide-y divide-border rounded-[12px] border border-border bg-muted/25">
              {trackerLogs.slice(0, 8).map((log) => {
                const lead = leadById.get(log.leadId) ?? null
                const timeStr = new Date(log.dateTime).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })
                return (
                  <div
                    key={log.id}
                    tabIndex={0}
                    onClick={() => {
                      if (lead) setDrawerLead(lead)
                    }}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && lead) {
                        e.preventDefault()
                        setDrawerLead(lead)
                      }
                    }}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[12px] transition-colors hover:bg-muted/60 focus:outline-none cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-foreground">
                        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                          {timeStr}
                        </span>{' '}
                        <span className="font-semibold">{log.rep}</span> called{' '}
                        <span className="font-semibold text-primary">
                          {lead?.college ?? '—'}
                        </span>
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {log.decision || log.discussion}
                      </p>
                    </div>
                    <Badge variant="outline">{log.outcome}</Badge>
                  </div>
                )
              })}
            </div>
          )}
        </div>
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
