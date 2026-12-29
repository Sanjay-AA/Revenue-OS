import { useState } from 'react'
import { useApp } from '@/context/AppContext'
import { Button } from '@/components/ui/button'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import { LogCallSheet } from '@/components/calls/LogCallSheet'
import type { Lead } from '@/types/app'
import { PhoneCall } from 'lucide-react'

export function CallsPage() {
  const { activeWorkspace, callLogs, leads, getStage } = useApp()
  const [period, setPeriod] = useState(new URLSearchParams(location.search).has('today')?1:30)
  const [query, setQuery] = useState('')
  const [outcome, setOutcome] = useState('')
  const [page, setPage] = useState(0)
  const [history, setHistory] = useState<Lead | null>(null)
  const [calling, setCalling] = useState<Lead | null>(null)
  const [choose, setChoose] = useState(false)
  const directory = new Map(leads.map(l => [l.id,l]))
  const start = new Date(Date.UTC(2026,11,27-period)).toISOString().slice(0,10)
  const calls = callLogs.filter(c => c.dateTime >= start && c.dateTime.slice(0,10) <= '2026-12-26')
  const connected = calls.filter(c => c.outcome !== 'No answer').length
  const rows = calls.filter(c => (!outcome || c.outcome === outcome) &&
    [directory.get(c.leadId)?.college,c.contact,c.rep,c.discussion,c.nextStep].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b) => b.dateTime.localeCompare(a.dateTime))
  const last = Math.max(0,Math.ceil(rows.length/25)-1)
  const current = Math.min(last,page)
  return <div className="space-y-4">
    <div className="crm-row">
      <div><h1 className="font-bold">Call log</h1><p className="crm-note">{activeWorkspace.name} · Call history</p></div>
      <div className="crm-row">
        <select className="crm-control" aria-label="Call period" value={period} onChange={e=>{setPeriod(+e.target.value);setPage(0)}}>
          {[1,7,30,90].map(n=><option value={n} key={n}>{n===1?'Today':`Last ${n} days`}</option>)}
        </select>
        <Button onClick={()=>setChoose(!choose)}><PhoneCall/>Log call</Button>
      </div>
    </div>
    {choose && <select autoFocus className="crm-control w-full" aria-label="Choose a lead" value="" onChange={e=>{setCalling(directory.get(e.target.value) ?? null);setChoose(false)}}>
      <option disabled value="">Choose a lead to log a call</option>
      {leads.map(l=><option key={l.id} value={l.id}>{l.college} · {l.city}</option>)}
    </select>}
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {[
        ['Calls logged',calls.length,'Selected period'],
        ['Connected',connected, calls.length ? Math.round(connected*100/calls.length)+'% connection rate' : 'No calls'],
        ['No answer',calls.length-connected,'Call attempts'],
        ['Demos agreed',calls.filter(c=>c.outcome==='Demo agreed').length,'Call outcomes']
      ].map(([label,count,note])=><div className="glass rounded-xl p-5" key={label}>
        <p className="text-sm">{label}</p><p className="my-2 text-3xl font-bold">{count}</p><p className="crm-note">{note}</p>
      </div>)}
    </div>
    <div className="flex flex-wrap gap-2">
      <input type="search" className="crm-control w-80" placeholder="Find a lead, contact or discussion" aria-label="Search calls" value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}}/>
      <select className="crm-control" aria-label="Call outcome" value={outcome} onChange={e=>{setOutcome(e.target.value);setPage(0)}}>
        <option value="">All calls</option>
        {[...new Set(callLogs.map(c=>c.outcome))].map(v=><option key={v}>{v}</option>)}
      </select>
    </div>
    <section className="glass rounded-xl overflow-hidden">
      <div className="crm-row p-4">
        <h2 className="font-semibold">Call history · {rows.length}</h2>
        <div className="crm-row text-xs">
          <Button size="sm" variant="outline" disabled={!current} onClick={()=>setPage(current-1)}>Previous</Button>
          {current+1} of {last+1}
          <Button size="sm" variant="outline" disabled={current===last} onClick={()=>setPage(current+1)}>Next</Button>
        </div>
      </div>
      <div className="overflow-auto">
        <table className="crm-table w-full min-w-[980px] text-[13px]">
          <thead><tr>{['Date and time','Employee','Lead / contact','Outcome','Discussion','Stage after call','Next step','Actions'].map(t=><th key={t}>{t}</th>)}</tr></thead>
          <tbody>{rows.slice(current*25,current*25+25).map(c=>{
            const lead=directory.get(c.leadId)
            return <tr key={c.id}>
              <td className="whitespace-nowrap">{new Date(c.dateTime).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'})}</td>
              <td>{c.rep}</td><td className="min-w-40"><strong>{lead?.college}</strong><p className="crm-note">{c.contact}</p></td>
              <td className="text-primary">{c.outcome}</td><td className="min-w-48">{c.discussion}</td>
              <td>{c.stageAfter == null ? '—' : getStage(c.stageAfter).label}</td><td>{c.nextStep}</td>
              <td>{lead && <div className="grid gap-2"><Button size="sm" variant="outline" onClick={()=>setHistory(lead)}>History</Button>
                <Button size="sm" variant="outline" onClick={()=>setCalling(lead)}>Log call</Button></div>}</td>
            </tr>
          })}</tbody>
        </table>
      </div>
      {!rows.length && <p className="p-6 text-center crm-note">No matching calls.</p>}
    </section>
    <LeadDrawer lead={history} open={!!history} onOpenChange={open=>{if(!open)setHistory(null)}} onLogCall={lead=>{setHistory(null);setCalling(lead)}}/>
    <LogCallSheet lead={calling} open={!!calling} onOpenChange={open=>{if(!open)setCalling(null)}} onCallLogged={()=>setPage(0)}/>
  </div>
}
