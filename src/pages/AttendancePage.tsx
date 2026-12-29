import { Button } from '@/components/ui/button'
import { motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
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
  Present: 'bg-emerald-400/10 text-emerald-300 border-emerald-300/20',
  Late: 'bg-amber-400/10 text-amber-300 border-amber-300/20',
  Absent: 'bg-rose-400/10 text-rose-300 border-rose-300/20',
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

  const sortedAttendance = useMemo(() => {
    const priority: Record<AttendanceStatus, number> = {
      Absent: 0,
      Late: 1,
      'Signed out': 2,
      Present: 3,
    }
    return [...attendance].sort((a, b) => priority[a.status] - priority[b.status])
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
          <p className="text-[13px] text-muted-foreground">
            {counts.absent + counts.late > 0
              ? `${counts.absent + counts.late} exception${counts.absent + counts.late === 1 ? '' : 's'} today (${counts.absent} absent, ${counts.late} late) — listed first.`
              : 'All reps signed in on time today.'}
          </p>
        </div>
        <span className="rounded-[10px] border border-border bg-card px-3.5 py-2 text-[13px] font-semibold text-foreground tabular-nums">
          Cutoff: 10:30 IST
        </span>
      </div>

      <Shift key={activeWorkspace.id}/>
      {/* Status Summary Cards: 1st Card Gradient Highlight */}
      <motion.div
        data-stagger=""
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
          <p className="mt-2 text-[32px] font-bold leading-none text-amber-700 dark:text-amber-300 tabular-nums">
            <CountUpNumber value={counts.late} />
          </p>
        </motion.div>
        <motion.div
          variants={cardRiseVariants}
          {...hoverLiftMotion}
          className="rounded-[20px] border border-border bg-card p-5 shadow-2xs"
        >
          <p className="text-[12px] font-medium text-muted-foreground">Absent</p>
          <p className="mt-2 text-[32px] font-bold leading-none text-red-700 dark:text-rose-300 tabular-nums">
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
            Daily register ({attendance.length})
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
              {sortedAttendance.map((rec) => (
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

type ShiftEntry = { start:number; end?:number; away:number; pausedAt?:number; context:string }
function duration(ms:number) {
  const seconds=Math.floor(ms/1000)
  return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function Shift() {
  const {workspaceId}=useApp()
  const key='revenue-shifts-'+workspaceId
  const [entries,setEntries]=useState<ShiftEntry[]>(()=>JSON.parse(localStorage.getItem(key)||'[]'))
  const [now,setNow]=useState(()=>Date.now())
  const [notes,setNotes]=useState(false)
  const latest=entries.at(-1)
  const active=latest && !latest.end
  useEffect(()=>{
    if(!active)return
    const timer=setInterval(()=>setNow(Date.now()),1000)
    return ()=>clearInterval(timer)
  },[active])
  function save(row:ShiftEntry) {
    const next=active ? [...entries.slice(0,-1),row] : [...entries,row]
    setEntries(next)
    localStorage.setItem(key,JSON.stringify(next))
    setNow(Date.now())
  }
  const elapsed=latest?Math.max(0,(latest.end??now)-latest.start):0
  const away=latest?latest.away+(latest.pausedAt?Math.max(0,now-latest.pausedAt):0):0
  const stamp=(time:number)=>new Date(time).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})
  const month=(time:number)=>new Date(time).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',month:'long',year:'numeric'})
  const [filter,setFilter]=useState('')
  const rows=entries.filter(row=>month(row.start)===(filter||month(now)))
  return <section className="glass rounded-xl p-5 space-y-4">
    <div className="crm-row">
      <div><h2 className="font-semibold">My shift · {active?latest.pausedAt?'Away':'Working':'Off shift'}</h2>
        <p className="crm-note">{latest?'Started '+stamp(latest.start)+' IST':'Start the timer to record a shift on this device.'}</p>
      </div>
      <div className="crm-row">{active?<>
        <Button variant="outline" onClick={()=>save(latest.pausedAt?{...latest,away:latest.away+Date.now()-latest.pausedAt,pausedAt:undefined}:{...latest,pausedAt:Date.now()})}>{latest.pausedAt?'Resume work':'Mark away'}</Button>
        <Button variant="outline" onClick={()=>setNotes(!notes)}>Add context</Button>
        <Button onClick={()=>{save({...latest,end:Date.now(),away,pausedAt:undefined});setNotes(false)}}>Check out</Button>
      </>:<Button onClick={()=>save({start:Date.now(),away:0,context:''})}>Check in</Button>}</div>
    </div>
    {notes && active && <form className="crm-row" onSubmit={e=>{e.preventDefault();save({...latest,context:String(new FormData(e.currentTarget).get('context'))});setNotes(false)}}>
      <input className="crm-control flex-1" aria-label="Shift context" name="context" placeholder="Travel, client demo or research" defaultValue={latest.context}/><Button>Save</Button>
    </form>}
    <div className="grid gap-3 sm:grid-cols-3">
      {[elapsed-away,away,elapsed].map((ms,i)=><div className="rounded-xl bg-white/5 p-4" key={i}>
        <p className="crm-note">{['Work time','Time away','Shift duration'][i]}</p>
        <p className={'text-2xl font-semibold tabular-nums '+(i===0?'text-primary':'')}>{duration(ms)}</p>
      </div>)}
    </div>
    <p className="crm-note">Work time continues when this tab is closed. Mark yourself away for breaks. Personal shifts are saved on this device, separately from the sample team register.</p>
    <details>
      <summary className="cursor-pointer text-primary text-sm">Monthly attendance · {month(now)}</summary>
      <select className="crm-control mt-3" aria-label="Attendance month" value={filter||month(now)} onChange={e=>setFilter(e.target.value)}>
        {[...new Set([month(now),...entries.map(row=>month(row.start))])].map(m=><option key={m}>{m}</option>)}
      </select>
      <p className="crm-note py-2">{rows.length} recorded shifts</p>
      {rows.map(row=><div className="crm-row border-t border-border py-2 text-sm" key={row.start}>
        <span>{stamp(row.start)} – {row.end?stamp(row.end):'Active'}</span><span>{row.context}</span>
        <span>{duration((row.end||now)-row.start-row.away-(row.pausedAt?now-row.pausedAt:0))} worked</span>
      </div>)}
    </details>
  </section>
}
