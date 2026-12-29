import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Video } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useApp } from '@/context/AppContext'
import type { Appointment } from '@/types/app'

const today = '2026-12-26'
const dateAt = (day:string, offset:number) => new Date(Date.parse(day)+offset*86400000).toISOString().slice(0,10)
const label = (date:string) => new Date(date).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})

function calendarUrl(event:Appointment) {
  const start = new Date(event.start+':00+05:30')
  const stamp = (date:Date) => date.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
  const dates = stamp(start)+'/'+stamp(new Date(start.getTime()+45*60000))
  return 'https://calendar.google.com/calendar/render?'+new URLSearchParams({
    action:'TEMPLATE',text:event.title,dates,details:event.link || ''
  })
}

function useSchedule() {
  const {meetings,leads} = useApp()
  const demos = leads.filter(l=>l.stage===5 && !l.demoCompleted).map(l=>({
    id:l.id, leadId:l.id, title:l.college+' demo', workspaceId:l.workspaceId,
    start:l.demoStart || l.nextCallback+'T11:00',link:l.demoLink
  }))
  return [...meetings,...demos].sort((a,b)=>a.start.localeCompare(b.start))
}

function EventActions({event}:{event:Appointment}) {
  return <div className="flex flex-wrap gap-2">
    {event.link && <Button asChild size="sm"><a href={event.link} target="_blank" rel="noreferrer"><Video/>Join {event.leadId?'demo':'meeting'}</a></Button>}
    <Button variant="outline" size="sm" asChild><a href={calendarUrl(event)} target="_blank" rel="noreferrer"><CalendarDays/>Google Calendar</a></Button>
  </div>
}

export function NextMeeting() {
  const event=useSchedule().find(e=>e.start>=today+'T15:00')
  return <section className="glass crm-row rounded-xl p-5">
    <div className="flex gap-4 items-center">
      <Video className="text-primary" />
      <div><Link to="/meetings" className="text-xs font-semibold text-primary">Next meeting</Link>
        <p className="font-semibold">{event?.title || 'No upcoming meetings'}</p>
        {event && <p className="crm-note">{label(event.start.slice(0,10))} · {event.start.slice(11)} IST</p>}
      </div>
    </div>
    {event ? <EventActions event={event}/> : <Button asChild variant="outline"><Link to="/meetings">Schedule meeting</Link></Button>}
  </section>
}

export function MeetingsPage() {
  const {activeWorkspace,leads,addMeeting,updateLead,showToast} = useApp()
  const [params,setParams]=useSearchParams()
  const kind=params.get('new')
  const demo=kind==='demo'
  const existing=leads.find(l=>l.id===params.get('lead'))
  const [date,setDate]=useState(today)
  const [agenda,setAgenda]=useState(false)
  const events=useSchedule()
  const monday=dateAt(date,-((new Date(date).getUTCDay()+6)%7))
  const week=Array.from({length:7},(_,i)=>dateAt(monday,i))
  const visible=events.filter(e=>week.includes(e.start.slice(0,10)))
  const hours=[...new Set([8,9,10,11,12,13,14,15,16,17,18,...visible.map(e=>Number(e.start.slice(11,13)))])].sort((a,b)=>a-b)
  return <div className="space-y-4">
    <div className="crm-row">
      <div><h1 className="font-bold">Meetings</h1><p className="crm-note">{activeWorkspace.name} · Calendar · Asia/Kolkata</p></div>
      <div className="crm-row">
        <Button variant="outline" onClick={()=>setParams({new:'demo'})}><Video/>New demo</Button>
        <Button onClick={()=>setParams({new:'meeting'})}><Plus/>New meeting</Button>
      </div>
    </div>
    {kind && <form key={kind} className="glass rounded-xl p-5 space-y-4" onSubmit={e=>{
      e.preventDefault()
      const data=new FormData(e.currentTarget)
      const start=String(data.get('start'))
      const link=String(data.get('link')).trim()
      const title=String(data.get('title')).trim()
      if(!title)return
      if(demo)updateLead(title,{stage:5,demoStart:start,demoLink:link,nextCallback:start.slice(0,10),demoCompleted:false})
      else addMeeting(title,start,link)
      setDate(start.slice(0,10))
      setParams({})
      showToast({title:demo?'Demo scheduled':'Meeting scheduled'})
    }}>
      <h2 className="font-semibold">{demo?'Schedule demo':'New meeting'} · 45 minutes</h2>
      <div className="grid gap-3 md:grid-cols-3">
        {demo ? <select className="crm-control" required name="title" aria-label="Lead" defaultValue={params.get('lead')||''}>
          <option value="">Choose a lead</option>
          {leads.filter(l=>l.stage>0 && l.stage<=5).map(l=><option value={l.id} key={l.id}>{l.college} · {l.city}</option>)}
        </select> : <input className="crm-control" name="title" required pattern=".*\S.*" placeholder="Meeting title" aria-label="Title"/>}
        <input required className="crm-control" type="datetime-local" name="start" aria-label="Start time in IST" min={today+'T00:00'} defaultValue={existing?.demoStart && existing.demoStart>=today ? existing.demoStart : (date<today?today:date)+'T10:00'}/>
        <input className="crm-control" name="link" defaultValue={existing?.demoLink} type="url" pattern="https://.+" placeholder="Video link (https://…)" aria-label="Video link"/>
      </div>
      <div className="flex gap-2"><Button>Schedule</Button><Button type="button" variant="outline" onClick={()=>setParams({})}>Cancel</Button></div>
      <p className="crm-note">Saved for this session. Use Google Calendar on the event to add it to your calendar.</p>
    </form>}
    <NextMeeting/>
    <section className="glass rounded-xl overflow-hidden">
      <div className="crm-row p-4">
        <div className="crm-row">
          <Button variant="outline" onClick={()=>setDate(today)}>Today</Button>
          <Button size="icon" aria-label="Previous week" variant="outline" onClick={()=>setDate(dateAt(date,-7))}><ChevronLeft/></Button>
          <Button size="icon" aria-label="Next week" variant="outline" onClick={()=>setDate(dateAt(date,7))}><ChevronRight/></Button>
          <input className="crm-control" aria-label="Go to date" type="date" value={date} onChange={e=>{if(e.target.value)setDate(e.target.value)}}/>
        </div>
        <div className="flex gap-2">{['Week','Agenda'].map((v,i)=><Button key={v} size="sm" variant={agenda===!!i?'default':'outline'} onClick={()=>setAgenda(!!i)}>{v}</Button>)}</div>
      </div>
      {!agenda && <div className="overflow-auto max-h-[510px]">
        <table className="w-full table-fixed min-w-[930px] text-xs">
          <thead className="sticky top-0"><tr><th className="w-16 bg-surface">IST</th>{week.map(d=><th className="bg-surface p-3" key={d}>{label(d)}</th>)}</tr></thead>
          <tbody>{hours.map(h=><tr key={h}>
            <th className="align-top py-3 font-medium text-muted-foreground">{h}:00</th>
            {week.map(d=><td key={d} className={'h-20 align-top p-1 border border-border '+(d===today?'bg-primary/10':'')}>
              {visible.filter(ev=>ev.start.startsWith(d+'T'+String(h).padStart(2,'0'))).map(ev=>
                <button key={ev.id} onClick={()=>setAgenda(true)} className="block w-full text-left rounded-lg border border-primary/30 bg-secondary p-2 mb-1">
                  <span className="block text-primary">{ev.start.slice(11)}</span>{ev.title}
                </button>)}
            </td>)}
          </tr>)}</tbody>
        </table>
      </div>}
      <div className="p-5 divide-y divide-border">
        <h2 className="font-semibold pb-3">Agenda · {label(monday)} – {label(week[6])}</h2>
        {!visible.length && <p className="crm-note pt-3">No meetings this week.</p>}
        {visible.map(ev=><div className="crm-row py-3" key={ev.id}>
          <div><p className="text-sm font-semibold">{ev.title}</p><p className="crm-note">{label(ev.start.slice(0,10))} · {ev.start.slice(11)} IST</p></div>
          <EventActions event={ev}/>
        </div>)}
      </div>
    </section>
  </div>
}
