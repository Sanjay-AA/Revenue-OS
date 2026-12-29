import { Link } from 'react-router-dom'
import { Calendar, Copy, ExternalLink, PhoneCall, Video } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LogCallSheet } from '@/components/calls/LogCallSheet'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import type { Lead } from '@/types/app'

const TODAY_ISO = '2026-12-26'

export function DemosPage() {
  const { activeWorkspace, workspaceLabels, leads, updateLead, getPlan, showToast } =
    useApp()
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null)
  const [callingLead, setCallingLead] = useState<Lead | null>(null)

  const [completing,setCompleting]=useState<Lead | null>(null)
  const upcomingDemos = useMemo(
    () => leads.filter((l) => l.stage === 5 && !l.demoCompleted && (l.demoStart || l.nextCallback) >= TODAY_ISO),
    [leads]
  )

  const missingOutcomeDemos = leads.filter(l=>l.stage===5 && !l.demoCompleted && (l.demoStart || l.nextCallback)<TODAY_ISO)
  const unscheduled = leads.filter(l=>l.stage===4 || l.stage===3)
  const done = leads.filter(l=>l.demoCompleted)

  const handleCopyLink = (link: string, college: string) => {
    void navigator.clipboard?.writeText(link)
    showToast({
      title: 'Meeting link copied',
      description: `${college} · ${link}`,
    })
  }

  const renderDemoList = (
    title: string,
    subtitle: string,
    items: Lead[],
    isScheduled: boolean
  ) => (
    <section className="rounded-[20px] border border-border bg-card shadow-2xs overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h2 className="text-[16px] font-semibold text-foreground">{title}</h2>
          <p className="text-[12px] text-muted-foreground">{subtitle}</p>
        </div>
        <Badge variant="secondary" className="tabular-nums">
          {items.length}
        </Badge>
      </div>

      {items.length === 0 ? (
        <div className="p-8 text-center text-[13px] text-muted-foreground">
          No {workspaceLabels.entityPlural.toLowerCase()} in this list.
        </div>
      ) : (
        <div className="divide-y divide-border">
          {items.map((lead) => {
            const meetingLink = lead.demoLink
            const plan = getPlan(lead.plan)
            return (
              <div
                key={lead.id}
                tabIndex={0}
                onClick={() => setDrawerLead(lead)}
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setDrawerLead(lead)
                  }
                }}
                className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-muted/60 focus:bg-muted/70 focus:outline-none lg:flex-row lg:items-center flex-wrap sm:justify-between cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-[14px] font-semibold text-foreground">
                      {lead.college}
                    </p>
                    <Badge variant={isScheduled ? 'default' : 'outline'}>
                      {isScheduled ? 'Scheduled demo' : 'Follow-up / Email Sent'}
                    </Badge>
                  </div>
                  <p className="text-[12px] text-muted-foreground tabular-nums">
                    {lead.contacts[0]?.name} · {lead.rep} · {formatINR(plan.priceInr)}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-[12px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1 font-medium text-foreground tabular-nums">
                      <Calendar size={14} strokeWidth={1.5} className="text-primary" />
                      {isScheduled ? (lead.demoStart || lead.nextCallback+'T11:00').replace('T',' · ')+' IST' : 'Callback · '+lead.nextCallback}
                    </span>
                    <span className="inline-flex items-center gap-1 break-all font-mono text-[11px] text-primary">
                      <Video size={14} strokeWidth={1.5} />
                      {meetingLink || 'Link not added yet'}
                    </span>
                  </div>
                </div>

                <div
                  className="flex flex-wrap items-center gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button size="sm" variant="outline" asChild><Link to={'/meetings?new=demo&lead='+lead.id}>{isScheduled?'Reschedule':'Schedule'}</Link></Button>
                  {isScheduled && <Button size="sm" onClick={()=>setCompleting(lead)}>Complete demo</Button>}
                  {meetingLink && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCopyLink(meetingLink, lead.college)}
                      >
                        <Copy size={14} strokeWidth={1.5} />
                        Copy link
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          window.open(meetingLink, '_blank', 'noopener,noreferrer')
                        }
                      >
                        <ExternalLink size={14} strokeWidth={1.5} />
                        Join
                      </Button>
                    </>
                  )}
                  <Button size="sm" onClick={() => setCallingLead(lead)}>
                    <PhoneCall size={14} strokeWidth={1.75} />
                    Log call
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )

  return (
    <div className="space-y-4">
      <div className="crm-row">
        <div><h1 className="font-bold">Demos</h1><p className="crm-note">{activeWorkspace.name} · Walkthroughs</p></div>
        <div className="crm-row">
          <Button asChild variant="outline"><Link to="/meetings">Meetings</Link></Button>
          <Button asChild><Link to="/meetings?new=demo"><Calendar/>Schedule demo</Link></Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="glass rounded-xl p-5"><p className="text-sm">Scheduled demos</p><p className="my-2 text-3xl font-bold">{upcomingDemos.length}</p><p className="crm-note">Upcoming or in progress</p></div>
        <div className="glass rounded-xl p-5"><p className="text-sm">To be scheduled</p><p className="my-2 text-3xl font-bold">{unscheduled.length}</p><p className="crm-note">Waiting for a confirmed slot</p></div>
      </div>
      {completing && <div className="fixed inset-0 z-40 grid place-items-center bg-black/70 p-4" onKeyDown={e=>{if(e.key==='Escape')setCompleting(null)}}>
        <form className="rounded-xl border border-border bg-surface p-6 space-y-4 max-w-md" onSubmit={e=>{
          e.preventDefault()
          const students=Number(new FormData(e.currentTarget).get('students'))
          updateLead(completing.id,{demoCompleted:true, students:students || undefined})
          showToast({title:'Demo completed',description:completing.college})
          setCompleting(null)
        }}>
          <h2 className="font-semibold">Complete demo · {completing.college}</h2>
          {activeWorkspace.id==='aivi-campus-os' && <label className="block text-sm">Confirmed students<input autoFocus name="students" className="crm-control w-full mt-2" type="number" min="1" required/></label>}
          <div className="crm-row"><Button type="button" variant="outline" onClick={()=>setCompleting(null)}>Cancel</Button><Button>Confirm completion</Button></div>
        </form>
      </div>}
      {renderDemoList('Demo follow-up','Confirm attendance and record the outcome after each walkthrough.',missingOutcomeDemos,true)}
      {renderDemoList('Scheduled demos','All times are in India Standard Time.',upcomingDemos,true)}
      {done.length>0 && <section className="glass rounded-xl p-5"><h2 className="font-semibold">Completed demos</h2>
        {done.map(l=><div className="crm-row py-2 text-sm" key={l.id}><button onClick={()=>setDrawerLead(l)}>{l.college}</button>
          {l.students && <span>{l.students} students · {formatINR(l.students*200)} + GST annually</span>}
          <Button size="sm" onClick={()=>setCallingLead(l)}>Log follow-up</Button></div>)}
      </section>}
      {renderDemoList('To be scheduled','Confirm the time and add a video link.',unscheduled,false)}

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
