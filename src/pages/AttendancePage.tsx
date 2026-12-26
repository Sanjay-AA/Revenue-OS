import { motion } from 'motion/react'
import { useMemo } from 'react'
import { GlassSelect } from '@/components/ui/glass-select'
import { useApp } from '@/context/AppContext'
import {
  CountUpNumber,
  cardRiseVariants,
  hoverLiftMotion,
  staggerContainerVariants,
} from '@/lib/motion'
import { cn } from '@/lib/utils'
import type { AttendanceStatus } from '@/types/app'

const STATUS_BADGE_STYLE: Record<AttendanceStatus, string> = {
  Present: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Late: 'bg-amber-50 text-amber-700 border-amber-200',
  Absent: 'bg-red-50 text-red-700 border-red-200',
  'Signed out': 'bg-muted text-muted-foreground border-border',
}

const ALL_STATUSES: AttendanceStatus[] = ['Present', 'Late', 'Absent', 'Signed out']

export function AttendancePage() {
  const { activeWorkspace, attendance, updateAttendanceStatus, showToast } =
    useApp()

  const counts = useMemo(() => {
    return {
      present: attendance.filter((a) => a.status === 'Present').length,
      late: attendance.filter((a) => a.status === 'Late').length,
      absent: attendance.filter((a) => a.status === 'Absent').length,
      signedOut: attendance.filter((a) => a.status === 'Signed out').length,
    }
  }, [attendance])

  return (
    <div className="space-y-4">
      {/* Transparent Header (like Pipeline) */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[12px] font-medium text-muted-foreground">
            {activeWorkspace.name} · Admin only
          </p>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-foreground">
            Attendance
          </h1>
        </div>
        <span className="rounded-[10px] border border-border bg-card px-3.5 py-2 text-[13px] font-semibold text-foreground tabular-nums">
          Cutoff: 10:30 IST
        </span>
      </div>

      {/* Status Summary Cards: 1st Card Gradient Highlight */}
      <motion.div
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <motion.div
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          className="brand-gradient rounded-[20px] p-5 text-white shadow-sm"
        >
          <p className="text-[12px] font-medium text-white/80">Present</p>
          <p className="mt-2 text-[32px] font-bold leading-none tabular-nums">
            <CountUpNumber value={counts.present} />
          </p>
        </motion.div>
        <motion.div
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          className="rounded-[20px] border border-border bg-card p-5 shadow-2xs"
        >
          <p className="text-[12px] font-medium text-muted-foreground">
            Late (after 10:30 IST)
          </p>
          <p className="mt-2 text-[32px] font-bold leading-none text-amber-600 tabular-nums">
            <CountUpNumber value={counts.late} />
          </p>
        </motion.div>
        <motion.div
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          className="rounded-[20px] border border-border bg-card p-5 shadow-2xs"
        >
          <p className="text-[12px] font-medium text-muted-foreground">Absent</p>
          <p className="mt-2 text-[32px] font-bold leading-none text-red-600 tabular-nums">
            <CountUpNumber value={counts.absent} />
          </p>
        </motion.div>
        <motion.div
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          className="rounded-[20px] border border-border bg-card p-5 shadow-2xs"
        >
          <p className="text-[12px] font-medium text-muted-foreground">Signed out</p>
          <p className="mt-2 text-[32px] font-bold leading-none text-foreground tabular-nums">
            <CountUpNumber value={counts.signedOut} />
          </p>
        </motion.div>
      </motion.div>

      {/* Attendance Table */}
      <div className="overflow-hidden rounded-[20px] border border-border bg-card shadow-2xs">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-[16px] font-semibold text-foreground">
            Today&apos;s roster ({attendance.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="border-b border-border bg-muted/60 text-[12px] font-medium text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Rep</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Territory</th>
                <th className="px-4 py-3 font-medium">Sign-in (IST)</th>
                <th className="px-4 py-3 font-medium">Sign-out (IST)</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {attendance.map((rec) => (
                <tr key={rec.repId} className="transition-colors hover:bg-muted/50">
                  <td className="px-4 py-3 font-semibold text-foreground">
                    {rec.repName}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{rec.role}</td>
                  <td className="px-4 py-3 text-muted-foreground">{rec.territory}</td>
                  <td className="px-4 py-3 font-mono text-[12px] text-foreground tabular-nums">
                    {rec.signInTimeIst ?? '—'}
                  </td>
                  <td className="px-4 py-3 font-mono text-[12px] text-muted-foreground tabular-nums">
                    {rec.signOutTimeIst ?? '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-[8px] border px-2 py-0.5 text-[12px] font-medium',
                        STATUS_BADGE_STYLE[rec.status]
                      )}
                    >
                      {rec.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex justify-end">
                      <GlassSelect
                        ariaLabel={`Change status for ${rec.repName}`}
                        value={rec.status}
                        align="end"
                        onValueChange={(val) => {
                          const next = val as AttendanceStatus
                          updateAttendanceStatus(rec.repId, next)
                          showToast({
                            title: `Attendance updated · ${rec.repName}`,
                            description: `Marked as ${next}.`,
                          })
                        }}
                        options={ALL_STATUSES.map((st) => ({ value: st, label: st }))}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
