import { Mail, MapPin, Phone } from 'lucide-react'
import { motion } from 'motion/react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import {
  cardRiseVariants,
  hoverLiftMotion,
  staggerContainerVariants,
} from '@/lib/motion'

export function TeamPage() {
  const { activeWorkspace, reps, leads, callLogs, getPlan, dailyTarget, setPageFilter } =
    useApp()
  const navigate = useNavigate()

  const repStats = useMemo(() => {
    return reps.map((rep) => {
      const repLeads = leads.filter((l) => l.rep === rep.name && l.stage !== 0)
      const pipelineValue = repLeads.reduce(
        (sum, l) => sum + getPlan(l.plan).priceInr,
        0
      )
      const callsCount = callLogs.filter((c) => c.rep === rep.name).length
      const signedCount = repLeads.filter((l) => l.stage >= 8).length
      const overdueCount = repLeads.filter((l) => l.nextCallback < '2026-12-26').length

      return {
        rep,
        activeLeads: repLeads.length,
        pipelineValue,
        callsCount,
        signedCount,
        overdueCount,
      }
    })
  }, [reps, leads, callLogs, getPlan])

  return (
    <div className="space-y-4">
      {/* Transparent Header (like Pipeline) */}
      <div className="flex flex-col gap-1">
        <p className="text-[12px] font-medium text-muted-foreground">
          {activeWorkspace.name} · Admin only
        </p>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-foreground tabular-nums">
          Team ({reps.length})
        </h1>
        <p className="text-[13px] text-muted-foreground">
          Monitor each rep&apos;s call pace, overdue callbacks, and wins so you can support overloaded teammates.
        </p>
      </div>

      {/* 1 Gradient Highlight Summary Card + 2 Clean Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="brand-gradient rounded-[20px] p-5 text-white shadow-sm">
          <p className="text-[12px] font-medium text-white/80">Total owned pipeline</p>
          <p className="mt-2 text-[28px] font-bold leading-none tabular-nums">
            {formatINR(repStats.reduce((s, r) => s + r.pipelineValue, 0))}
          </p>
          <p className="mt-2 text-[12px] text-white/80 tabular-nums">
            Across {reps.length} active reps
          </p>
        </div>
        <div className="rounded-[20px] border border-border bg-card p-5">
          <p className="text-[12px] font-medium text-muted-foreground">Total calls logged</p>
          <p className="mt-2 text-[32px] font-bold leading-none text-foreground tabular-nums">
            {callLogs.length}
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">Target {dailyTarget} per rep</p>
        </div>
        <div className="rounded-[20px] border border-border bg-card p-5">
          <p className="text-[12px] font-medium text-muted-foreground">Signed &amp; pilot</p>
          <p className="mt-2 text-[32px] font-bold leading-none text-emerald-700 dark:text-emerald-300 tabular-nums">
            {repStats.reduce((s, r) => s + r.signedCount, 0)}
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">Across all reps</p>
        </div>
      </div>

      <motion.div
        data-stagger=""
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {repStats.map(({ rep, activeLeads, pipelineValue, callsCount, signedCount, overdueCount }) => (
          <motion.div
            key={rep.id}
            variants={cardRiseVariants}
            {...hoverLiftMotion}
            className="rounded-[20px] border border-border bg-card p-5 shadow-2xs space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-secondary text-[13px] font-semibold text-primary">
                  {rep.initials}
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-foreground">{rep.name}</p>
                  <p className="text-[12px] text-muted-foreground">{rep.territory}</p>
                </div>
              </div>
              <Badge variant={rep.role === 'Admin' ? 'default' : 'secondary'}>
                {rep.role}
              </Badge>
            </div>

            <div className="space-y-1.5 text-[12px] text-muted-foreground">
              <p className="flex items-center gap-2">
                <Mail size={15} strokeWidth={1.5} />
                {rep.email}
              </p>
              <p className="flex items-center gap-2 tabular-nums">
                <Phone size={15} strokeWidth={1.5} />
                {rep.phone}
              </p>
              <p className="flex items-center gap-2">
                <MapPin size={15} strokeWidth={1.5} />
                {rep.territory}
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2 border-t border-border pt-3 text-center text-[12px]">
              <div className="rounded-[10px] bg-muted p-2">
                <p className="text-muted-foreground">Active</p>
                <p className="font-bold text-foreground tabular-nums">{activeLeads}</p>
              </div>
              <div className="rounded-[10px] bg-muted p-2">
                <p className="text-muted-foreground">Calls</p>
                <p className="font-bold text-foreground tabular-nums">
                  {callsCount} / {dailyTarget}
                </p>
              </div>
              <div className="rounded-[10px] bg-muted p-2">
                <p className="text-muted-foreground">Overdue</p>
                <p
                  className={
                    overdueCount > 0
                      ? 'font-bold text-red-700 dark:text-rose-300 tabular-nums'
                      : 'font-bold text-foreground tabular-nums'
                  }
                >
                  {overdueCount}
                </p>
              </div>
              <div className="rounded-[10px] bg-muted p-2">
                <p className="text-muted-foreground">Wins</p>
                <p className="font-bold text-foreground tabular-nums">{signedCount}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-[13px] pt-0.5">
              <div>
                <span className="text-muted-foreground">Owned: </span>
                <span className="font-semibold text-primary tabular-nums">
                  {formatINR(pipelineValue)}
                </span>
              </div>
              {overdueCount > 0 && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setPageFilter('leads', 'rep', rep.name)
                    setPageFilter('leads', 'view', 'overdue')
                    navigate('/leads')
                  }}
                >
                  View overdue
                </Button>
              )}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}
