import { Mail, MapPin, Phone } from 'lucide-react'
import { motion } from 'motion/react'
import { useMemo } from 'react'
import { Badge } from '@/components/ui/badge'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import {
  cardRiseVariants,
  hoverLiftMotion,
  staggerContainerVariants,
} from '@/lib/motion'

export function TeamPage() {
  const { activeWorkspace, reps, leads, callLogs, getPlan } =
    useApp()

  const repStats = useMemo(() => {
    return reps.map((rep) => {
      const repLeads = leads.filter((l) => l.rep === rep.name && l.stage !== 8)
      const pipelineValue = repLeads.reduce(
        (sum, l) => sum + getPlan(l.plan).priceInr,
        0
      )
      const callsCount = callLogs.filter((c) => c.rep === rep.name).length
      const signedCount = repLeads.filter((l) => l.stage === 7).length

      return {
        rep,
        activeLeads: repLeads.length,
        pipelineValue,
        callsCount,
        signedCount,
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
          <p className="mt-2 text-[12px] text-muted-foreground">Target 45 per rep</p>
        </div>
        <div className="rounded-[20px] border border-border bg-card p-5">
          <p className="text-[12px] font-medium text-muted-foreground">Closed / pilot (#7)</p>
          <p className="mt-2 text-[32px] font-bold leading-none text-emerald-600 tabular-nums">
            {repStats.reduce((s, r) => s + r.signedCount, 0)}
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">Team-wide wins</p>
        </div>
      </div>

      <motion.div
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {repStats.map(({ rep, activeLeads, pipelineValue, callsCount, signedCount }) => (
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

            <div className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-center text-[12px]">
              <div className="rounded-[10px] bg-muted p-2">
                <p className="text-muted-foreground">Active</p>
                <p className="font-bold text-foreground tabular-nums">{activeLeads}</p>
              </div>
              <div className="rounded-[10px] bg-muted p-2">
                <p className="text-muted-foreground">Calls</p>
                <p className="font-bold text-foreground tabular-nums">{callsCount} / 45</p>
              </div>
              <div className="rounded-[10px] bg-muted p-2">
                <p className="text-muted-foreground">Signed</p>
                <p className="font-bold text-foreground tabular-nums">{signedCount}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-[13px] pt-0.5">
              <span className="text-muted-foreground">Owned pipeline</span>
              <span className="font-semibold text-primary tabular-nums">
                {formatINR(pipelineValue)}
              </span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}
