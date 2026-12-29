import { ArrowUpRight, Calendar, Plus, SlidersHorizontal, Sparkles } from 'lucide-react'
import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { formatINR } from '@/lib/format'
import { CALM_DURATION, calmTransition, hoverLiftMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'
import type { CallLog, Lead, Rep, StageDefinition, WorkspaceLabels } from '@/types/app'

interface GradientDashboardViewProps {
  workspaceName: string
  workspaceLabels: WorkspaceLabels
  leads: Lead[]
  teamDailyTarget: number
  callsLoggedToday: number
  reps: Rep[]
  callLogs: CallLog[]
  stages: StageDefinition[]
  signedRevenue: number
  openPipelineValue: number
  callbacksDueCount: number
  stalledCount: number
  monthlyData: Array<{ month: string; claims: number; rev: number }>
  maxClaims: number
  winRate: number
  onAddCollege: () => void
  onOpenLead: (lead: Lead) => void
}

const DONUT_COLORS = ['#60A5FA', '#A78BFA', '#F472B6', '#FB7185', '#FBBF24']

export function GradientDashboardView({
  workspaceName,
  workspaceLabels,
  leads,
  teamDailyTarget,
  callsLoggedToday,
  reps,
  callLogs,
  stages,
  signedRevenue,
  openPipelineValue,
  callbacksDueCount,
  stalledCount,
  monthlyData,
  maxClaims,
  winRate,
  onAddCollege,
  onOpenLead,
}: GradientDashboardViewProps) {
  const navigate = useNavigate()
  const [balanceTab, setBalanceTab] = useState<'general' | 'pipeline' | 'signed'>('general')
  const [donutFilter, setDonutFilter] = useState<'all' | 'active' | 'demos' | 'won'>('all')

  const callsPct = Math.min(100, Math.round((callsLoggedToday / teamDailyTarget) * 100))

  const primaryBalance =
    balanceTab === 'signed'
      ? signedRevenue
      : balanceTab === 'pipeline'
        ? openPipelineValue
        : signedRevenue + openPipelineValue

  const donutSlices = useMemo(() => {
    const activeLeads = leads.filter((l) => l.stage !== 8)
    const scoped =
      donutFilter === 'won'
        ? activeLeads.filter((l) => l.stage === 7)
        : donutFilter === 'demos'
          ? activeLeads.filter((l) => l.stage >= 4 && l.stage <= 5)
          : donutFilter === 'active'
            ? activeLeads.filter((l) => l.stage >= 1 && l.stage <= 6)
            : activeLeads

    const buckets = [
      {
        label: stages.find((s) => s.id === 1)?.label ?? 'Start',
        count: scoped.filter((l) => l.stage <= 2).length,
      },
      {
        label: stages.find((s) => s.id === 3)?.label ?? 'Email Sent',
        count: scoped.filter((l) => l.stage === 3).length,
      },
      {
        label: 'Demo Stage',
        count: scoped.filter((l) => l.stage === 4 || l.stage === 5).length,
      },
      {
        label: 'MOU Signing',
        count: scoped.filter((l) => l.stage === 6).length,
      },
      {
        label: 'Closed / Pilot',
        count: scoped.filter((l) => l.stage === 7).length,
      },
    ].filter((b) => b.count > 0)

    const total = buckets.reduce((acc, b) => acc + b.count, 0) || 1
    let offset = 0
    return {
      total: scoped.length,
      segments: buckets.map((b, i) => {
        const pct = (b.count / total) * 100
        const start = offset
        offset += pct
        return {
          ...b,
          color: DONUT_COLORS[i % DONUT_COLORS.length],
          pct,
          start,
        }
      }),
    }
  }, [leads, stages, donutFilter])

  const donutConic = useMemo(() => {
    if (donutSlices.segments.length === 0) {
      return 'conic-gradient(#E5E7EB 0% 100%)'
    }
    const stops = donutSlices.segments
      .map((s) => `${s.color} ${s.start.toFixed(1)}% ${(s.start + s.pct).toFixed(1)}%`)
      .join(', ')
    return `conic-gradient(${stops})`
  }, [donutSlices])

  const recentCalls = useMemo(() => callLogs.slice(0, 3), [callLogs])
  const leadById = useMemo(() => {
    const map = new Map<string, Lead>()
    leads.forEach((l) => map.set(l.id, l))
    return map
  }, [leads])

  return (
    <div className="relative space-y-5 overflow-hidden pb-4">
      {/* Vector Background Artwork Behind Cards */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 720"
        className="pointer-events-none absolute -top-10 left-1/2 -z-10 h-[680px] w-[1200px] -translate-x-1/2 opacity-70"
        fill="none"
      >
        <defs>
          <linearGradient id="vec-ribbon-1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.45" />
            <stop offset="48%" stopColor="#FBCFE8" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#C4B5FD" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id="vec-ribbon-2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.38" />
            <stop offset="50%" stopColor="#DDD6FE" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#FECDD3" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <path
          d="M-60 220 C 220 90, 420 380, 700 210 C 940 65, 1080 280, 1260 170"
          stroke="url(#vec-ribbon-1)"
          strokeWidth="68"
          strokeLinecap="round"
        />
        <path
          d="M-40 520 C 240 410, 490 640, 770 460 C 990 320, 1110 530, 1260 440"
          stroke="url(#vec-ribbon-2)"
          strokeWidth="54"
          strokeLinecap="round"
        />
        <circle cx="980" cy="140" r="145" fill="url(#vec-ribbon-1)" opacity="0.35" />
        <circle cx="210" cy="560" r="165" fill="url(#vec-ribbon-2)" opacity="0.35" />
      </svg>

      {/* Top Greeting & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-[#111113]">
            Dashboard
          </h1>
          <p className="text-[13px] text-[#71717a]">
            {workspaceName} · Hello, Revenue Team 👋
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/leads')}
            className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#111113] shadow-2xs ring-1 ring-black/5 transition-transform hover:scale-105 cursor-pointer"
            aria-label="Filter leads"
          >
            <SlidersHorizontal size={16} strokeWidth={1.6} />
            <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#E11D48] text-[9px] font-bold text-white">
              {callbacksDueCount}
            </span>
          </button>

          <Button
            onClick={onAddCollege}
            className="h-9 rounded-full bg-[#111113] px-4 text-[13px] font-medium text-white shadow-[0_8px_18px_rgba(17,17,19,0.16)] hover:bg-[#27272A]"
          >
            <Plus size={15} strokeWidth={1.75} />
            Add New
          </Button>

          <button
            type="button"
            onClick={() => navigate('/demos')}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[12px] font-medium text-[#111113] shadow-2xs ring-1 ring-black/5 hover:bg-white/90 cursor-pointer"
          >
            <Calendar size={14} strokeWidth={1.5} className="text-[#71717a]" />
            Dec 2026
          </button>
        </div>
      </div>

      {/* 3-Column Bento Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Column 1: Tall "Balance / Revenue" Card with 3D Vector Ribbon Behind Glass */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={calmTransition(CALM_DURATION.base)}
          className="lg:col-span-4 rounded-[26px] border border-black/[0.05] bg-white/95 p-5 shadow-[0_14px_38px_rgba(15,23,42,0.045)] space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-[#111113]">
              Revenue Balance
            </h2>
            <button
              type="button"
              onClick={() => navigate('/deals-mou')}
              aria-label="Open Deals & MOU"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.06] bg-white text-[#111113] transition-colors hover:bg-[#F4F4F5] cursor-pointer"
            >
              <ArrowUpRight size={15} strokeWidth={1.6} />
            </button>
          </div>

          {/* Vector 3D Ribbon Artwork Behind Frosted Inner Card */}
          <div className="relative pt-2">
            {/* Abstract 3D-style Iridescent Torus Vector */}
            <svg
              aria-hidden="true"
              viewBox="0 0 320 150"
              className="pointer-events-none mx-auto -mb-12 h-32 w-full"
              fill="none"
            >
              <defs>
                <linearGradient id="torus-a" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FDBA74" />
                  <stop offset="38%" stopColor="#F472B6" />
                  <stop offset="72%" stopColor="#A78BFA" />
                  <stop offset="100%" stopColor="#60A5FA" />
                </linearGradient>
                <linearGradient id="torus-b" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FEF08A" />
                  <stop offset="50%" stopColor="#FDA4AF" />
                  <stop offset="100%" stopColor="#93C5FD" />
                </linearGradient>
              </defs>
              <ellipse
                cx="160"
                cy="74"
                rx="88"
                ry="44"
                transform="rotate(-12 160 74)"
                stroke="url(#torus-a)"
                strokeWidth="28"
                opacity="0.92"
              />
              <ellipse
                cx="168"
                cy="70"
                rx="64"
                ry="28"
                transform="rotate(14 168 70)"
                stroke="url(#torus-b)"
                strokeWidth="16"
                opacity="0.88"
              />
            </svg>

            {/* Frosted Glass Sub-Card */}
            <div className="relative rounded-[22px] border border-white/80 bg-white/75 p-4 shadow-[0_10px_28px_rgba(15,23,42,0.06)] backdrop-blur-xl space-y-4">
              {/* Segmented Pills */}
              <div className="flex items-center gap-1 rounded-full bg-white/85 p-1 ring-1 ring-black/[0.05]">
                {(
                  [
                    { id: 'general', label: 'General' },
                    { id: 'pipeline', label: 'Pipeline' },
                    { id: 'signed', label: 'Signed' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setBalanceTab(t.id)}
                    className={cn(
                      'flex-1 rounded-full py-1 text-[11px] font-semibold transition-all cursor-pointer',
                      balanceTab === t.id
                        ? 'bg-[#111113] text-white shadow-2xs'
                        : 'text-[#71717a] hover:text-[#111113]'
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div>
                <p className="text-[11px] font-medium text-[#71717a]">
                  Total in Dec 2026
                </p>
                <p className="mt-0.5 text-[26px] font-bold tracking-tight text-[#111113] tabular-nums">
                  {formatINR(primaryBalance)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-black/[0.06] pt-3">
                <div>
                  <p className="text-[11px] text-[#71717a]">Open Pipeline</p>
                  <p className="text-[14px] font-bold text-[#111113] tabular-nums">
                    {formatINR(openPipelineValue)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#71717a]">Signed MOU</p>
                  <p className="text-[14px] font-bold text-[#111113] tabular-nums">
                    {formatINR(signedRevenue)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Multi-series Slender Vertical Bar Chart */}
          <div className="space-y-3 pt-2">
            <div className="flex h-36 items-end justify-between gap-2 px-1">
              {monthlyData.map((d) => {
                const h1 = Math.max(18, Math.round((d.claims / maxClaims) * 100))
                const h2 = Math.max(14, Math.round(h1 * 0.65))
                const h3 = Math.max(10, Math.round(h1 * 0.42))
                return (
                  <div
                    key={d.month}
                    className="flex flex-1 flex-col items-center gap-1.5 h-full justify-end"
                  >
                    <div className="flex w-full flex-1 items-end justify-center gap-1">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${h2}%` }}
                        transition={calmTransition(CALM_DURATION.slow)}
                        className="w-1.5 rounded-full bg-[#93C5FD]"
                      />
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${h1}%` }}
                        transition={calmTransition(CALM_DURATION.slow)}
                        className="w-1.5 rounded-full bg-[#DC2626]"
                      />
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${h3}%` }}
                        transition={calmTransition(CALM_DURATION.slow)}
                        className="w-1.5 rounded-full bg-[#FDBA74]"
                      />
                    </div>
                    <span className="text-[11px] font-medium text-[#71717a]">
                      {d.month}
                    </span>
                  </div>
                )
              })}
            </div>

            <div className="flex items-center justify-center gap-4 text-[11px] font-medium text-[#71717a]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
                Claims
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#93C5FD]" />
                Pipeline
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#FDBA74]" />
                Target
              </span>
            </div>
          </div>
        </motion.section>

        {/* Column 2: Monthly Call Budget + Donut Breakdown + Win Quota */}
        <div className="lg:col-span-4 space-y-5">
          {/* Card 1: Daily Call Target with Pastel Gradient Progress */}
          <motion.section
            {...hoverLiftMotion}
            className="rounded-[24px] border border-black/[0.05] bg-white/95 p-5 shadow-[0_12px_32px_rgba(15,23,42,0.04)] space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#111113]">
                Daily Call Target
              </h2>
              <button
                type="button"
                onClick={() => navigate('/today')}
                aria-label="Open Today queue"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-black/[0.06] text-[#111113] hover:bg-[#F4F4F5] cursor-pointer"
              >
                <ArrowUpRight size={14} strokeWidth={1.6} />
              </button>
            </div>

            <div className="flex items-end justify-between text-[12px]">
              <div>
                <p className="text-[#71717a]">Team calls today</p>
                <p className="text-[16px] font-bold text-[#111113] tabular-nums">
                  {callsLoggedToday} / {teamDailyTarget} calls
                </p>
              </div>
              <div className="text-right">
                <p className="text-[#71717a]">Stalled</p>
                <p className="text-[14px] font-semibold text-[#111113] tabular-nums">
                  {stalledCount} {workspaceLabels.entityPlural.toLowerCase()}
                </p>
              </div>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F2F6]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${callsPct}%` }}
                transition={calmTransition(CALM_DURATION.slow)}
                className="h-full rounded-full bg-gradient-to-r from-[#A78BFA] via-[#F472B6] to-[#FB7185]"
              />
            </div>
          </motion.section>

          {/* Card 2: Pipeline Breakdown Donut */}
          <motion.section
            {...hoverLiftMotion}
            className="rounded-[24px] border border-black/[0.05] bg-white/95 p-5 shadow-[0_12px_32px_rgba(15,23,42,0.04)] space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#111113]">
                Pipeline Mix
              </h2>
              <span className="text-[12px] font-medium text-[#71717a]">
                Active {donutSlices.total}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'active', label: 'Active' },
                  { id: 'demos', label: 'Demos' },
                  { id: 'won', label: 'Won' },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setDonutFilter(pill.id)}
                  className={cn(
                    'rounded-full px-3 py-1 text-[11px] font-medium transition-all cursor-pointer',
                    donutFilter === pill.id
                      ? 'bg-[#111113] text-white'
                      : 'bg-[#F4F4F6] text-[#71717a] hover:text-[#111113]'
                  )}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4">
              <div
                className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full"
                style={{ background: donutConic }}
              >
                <div className="flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full bg-white shadow-inner">
                  <span className="text-[10px] font-medium text-[#71717a]">
                    Total
                  </span>
                  <span className="text-[15px] font-bold text-[#111113] tabular-nums">
                    {donutSlices.total}
                  </span>
                </div>
              </div>

              <div className="flex-1 space-y-1.5">
                {donutSlices.segments.slice(0, 5).map((seg) => (
                  <div
                    key={seg.label}
                    className="flex items-center justify-between text-[11px]"
                  >
                    <span className="flex items-center gap-1.5 truncate text-[#52525b]">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="truncate">{seg.label}</span>
                    </span>
                    <span className="font-semibold text-[#111113] tabular-nums">
                      {seg.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>

          {/* Card 3: Conversion Quota */}
          <motion.section
            {...hoverLiftMotion}
            className="rounded-[24px] border border-black/[0.05] bg-white/95 p-5 shadow-[0_12px_32px_rgba(15,23,42,0.04)] space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#111113]">
                Conversion Quota
              </h2>
              <span className="text-[12px] font-semibold text-[#111113] tabular-nums">
                {winRate}%
              </span>
            </div>
            <div className="flex items-center justify-between text-[12px] text-[#71717a]">
              <span>Win Rate vs 35% Goal</span>
              <span>{callbacksDueCount} due</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F1F2F6]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(15, Math.min(100, winRate * 2))}%` }}
                transition={calmTransition(CALM_DURATION.slow)}
                className="h-full rounded-full bg-gradient-to-r from-[#60A5FA] via-[#818CF8] to-[#A78BFA]"
              />
            </div>
          </motion.section>
        </div>

        {/* Column 3: Stacked Iridescent Revenue Card + Reps + Latest Calls */}
        <div className="lg:col-span-4 space-y-5">
          {/* Stacked Iridescent Card Deck */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-[15px] font-semibold text-[#111113]">
                Revenue Accounts
              </h2>
              <button
                type="button"
                onClick={() => navigate('/pipeline')}
                className="text-[12px] font-medium text-[#71717a] hover:text-[#111113] cursor-pointer"
              >
                Pipeline →
              </button>
            </div>

            <div className="relative pt-3">
              {/* Back Stacked Layer 2 */}
              <div className="mx-6 h-5 rounded-t-[18px] bg-gradient-to-r from-[#60A5FA] via-[#A78BFA] to-[#F472B6] opacity-75" />
              {/* Back Stacked Layer 1 */}
              <div className="mx-3 -mt-2 h-5 rounded-t-[20px] bg-gradient-to-r from-[#FDE68A] via-[#FBCFE8] to-[#93C5FD] opacity-85" />
              {/* Front Iridescent Card */}
              <div className="brand-gradient -mt-2 rounded-[24px] p-5 shadow-[0_18px_40px_rgba(167,139,250,0.22)] space-y-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#111113]/80">
                    <Sparkles size={14} strokeWidth={1.75} />
                    {workspaceName}
                  </span>
                  <span className="text-[13px] font-bold tracking-wider text-[#111113]/85">
                    AIVI
                  </span>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[#111113]/70">
                    Signed Revenue
                  </p>
                  <p className="text-[24px] font-bold tracking-tight text-[#111113] tabular-nums">
                    {formatINR(signedRevenue)}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[12px] font-semibold text-[#111113]/75 tabular-nums">
                  <span>•••• 2026</span>
                  <span>Q4 / 26</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onAddCollege}
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-black/[0.06] bg-white text-[13px] font-medium text-[#111113] shadow-2xs transition-colors hover:bg-[#F4F4F5] cursor-pointer"
            >
              <Plus size={15} strokeWidth={1.6} />
              Add New {workspaceLabels.entitySingular}
            </button>
          </div>

          {/* Quick Team / Reps Strip */}
          <div className="rounded-[24px] border border-black/[0.05] bg-white/95 p-4 shadow-[0_12px_32px_rgba(15,23,42,0.04)] space-y-3">
            <h2 className="text-[14px] font-semibold text-[#111113]">
              Active Reps
            </h2>
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => navigate('/team')}
                aria-label="Manage team"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-dashed border-black/20 text-[#111113] hover:bg-[#F4F4F5] cursor-pointer"
              >
                <Plus size={15} strokeWidth={1.6} />
              </button>
              {reps.map((rep, idx) => (
                <button
                  key={rep.id}
                  type="button"
                  onClick={() => navigate('/team')}
                  title={rep.name}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white ring-2 ring-white transition-transform hover:scale-105 cursor-pointer"
                  style={{
                    backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length],
                  }}
                >
                  {rep.initials}
                </button>
              ))}
            </div>
          </div>

          {/* Latest Calls / Transactions */}
          <div className="rounded-[24px] border border-black/[0.05] bg-white/95 p-4 shadow-[0_12px_32px_rgba(15,23,42,0.04)] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-[#111113]">
                Latest Calls
              </h2>
              <button
                type="button"
                onClick={() => navigate('/today')}
                className="text-[11px] font-medium text-[#71717a] hover:text-[#111113] cursor-pointer"
              >
                View all
              </button>
            </div>

            <div className="space-y-2.5">
              {recentCalls.length === 0 ? (
                <p className="py-3 text-center text-[12px] text-[#71717a]">
                  No calls logged yet.
                </p>
              ) : (
                recentCalls.map((call) => {
                  const lead = leadById.get(call.leadId)
                  return (
                    <button
                      key={call.id}
                      type="button"
                      onClick={() => lead && onOpenLead(lead)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl p-1.5 text-left transition-colors hover:bg-[#F6F7F9] cursor-pointer"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111113] text-[11px] font-bold text-white">
                          {(lead?.college ?? call.rep).slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-[#111113]">
                            {lead?.college ?? call.contact}
                          </p>
                          <p className="truncate text-[11px] text-[#71717a]">
                            {call.rep} · {call.outcome}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-[12px] font-semibold text-[#111113] tabular-nums">
                        {call.outcome === 'Demo agreed' ? '+Demo' : call.dateTime.split(',')[0]}
                      </span>
                    </button>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
