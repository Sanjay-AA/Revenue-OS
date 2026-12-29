import { Copy, Search, BookOpen, Speech, MessagesSquare } from 'lucide-react'
import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import {
  cardRiseVariants,
  hoverLiftMotion,
  staggerContainerVariants,
} from '@/lib/motion'
import { cn } from '@/lib/utils'

export function PlaybookPage() {
  const { activeWorkspace, workspaceLabels, plans, showToast } = useApp()
  const [searchParams, setSearchParams] = useSearchParams()
  const stageParam = searchParams.get('stage')
  const [query, setQuery] = useState('')
  const [stageChip, setStageChip] = useState<string>(() => {
    if (stageParam === '1' || stageParam === '2') return 'Stage 1–2'
    if (stageParam === '5' || stageParam === '6') return 'Stage 5–6'
    return 'ALL'
  })

  const [guide,setGuide]=useState(-1)
  const [saved,setSaved]=useState('')
  const scripts = useMemo(()=>
    activeWorkspace.id === 'aivi-campus-os'
      ? [
          {
            id: 'pb_1',
            title: 'Cold call opener (T&P cell)',
            stage: 'Stage 1–2',
            body: 'Hi [Name], calling from AIVI Campus OS. We help placement cells boost Day-1 offer conversions with AI mock interviews and recruiter readiness analytics. Do you have 2 minutes to see how peer Tier-1 campuses run a 1-day free pilot?',
          },
          {
            id: 'pb_2',
            title: 'Demo follow-up & MOU nudge',
            stage: 'Stage 5–6',
            body: 'Hi [Name], thanks for joining the walkthrough. Sharing the Pro Flagship MOU summary (₹2,49,999/yr) with the 1-day free pilot schedule included so your Registrar can sign off this week.',
          },
          {
            id: 'pb_3',
            title: 'Objection: "Budget is tight this semester"',
            stage: 'Objection handling',
            body: 'Completely understand. That is why we start with a zero-cost 1-day Free Pilot Session for 100 final-year students—you only proceed to Starter (₹99,999) or Growth (₹1,79,999) after seeing the placement readiness scorecards.',
          },
        ]
      : [
          {
            id: 'pb_hw_1',
            title: 'Security audit opener (CTO / CISO)',
            stage: 'Stage 1–2',
            body: 'Hi [Name], calling from HackMyWebsite.io. We run fast, developer-friendly OWASP & API pentests with 48-hour triage turnaround. Would you be open to a 15-minute scoping call this week?',
          },
          {
            id: 'pb_hw_2',
            title: 'Compliance & SOC2 follow-up',
            stage: 'Stage 5–6',
            body: 'Hi [Name], following up on our red-team walkthrough. Attached the Pro Red Team scope (₹2,49,999) including one complimentary re-test certificate for your SOC2 auditor.',
          },
          {
            id: 'pb_hw_3',
            title: 'Objection: "We already have automated scanners"',
            stage: 'Objection handling',
            body: 'Scanners catch surface CVEs, whereas our manual business-logic testing uncovers auth bypasses and IDORs before attackers or enterprise procurement teams do.',
          },
        ], [activeWorkspace.id])

  const filteredScripts = useMemo(() => {
    const q = query.trim().toLowerCase()
    return scripts.filter((s) => {
      if (stageChip !== 'ALL' && s.stage !== stageChip) return false
      if (!q) return true
      return (
        s.title.toLowerCase().includes(q) ||
        s.body.toLowerCase().includes(q) ||
        s.stage.toLowerCase().includes(q)
      )
    })
  }, [scripts, stageChip, query])

  const copyText = (title: string, text: string) => {
    void navigator.clipboard?.writeText(text)
    showToast({
      title: 'Copied to clipboard',
      description: `${title} (copy-only · nothing sent)`,
    })
  }

  return (
    <div className="space-y-4">
      {/* Transparent Header (like Pipeline) */}
      <div className="flex flex-col gap-1">
        <p className="text-[12px] font-medium text-muted-foreground">
          {activeWorkspace.name} · {workspaceLabels.planLabel}s &amp; scripts
        </p>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-foreground">
          Playbook
        </h1>
        <p className="text-[13px] text-muted-foreground">
          Search copy-ready call openers, demo follow-ups, and objection responses by stage.
        </p>
      </div>

      <section className="glass rounded-xl p-5 space-y-4">
        <div className="crm-row">
          <div><h2 className="font-semibold">{activeWorkspace.name} sales guide</h2><p className="crm-note">Practice a pitch or read a saved guide privately in this tab.</p></div>
          <label className="relative cursor-pointer rounded-full border border-border bg-white/5 px-4 py-2 text-sm focus-within:ring-2 focus-within:ring-primary">
            Open saved HTML
            <input type="file" accept=".html,.htm" className="sr-only" onChange={async e=>{
              const file=e.target.files?.[0]
              if(!file)return
              const template=document.createElement('template')
              template.innerHTML=await file.text()
              const doc=template.content
              doc.querySelectorAll('style,script,noscript').forEach(el=>el.remove())
              setSaved(doc.textContent?.trim() || 'No readable text found.')
              setGuide(3)
            }}/>
          </label>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {[BookOpen,Speech,MessagesSquare].map((Icon,i)=>
            <button key={i} onClick={()=>setGuide(guide===i?-1:i)} aria-expanded={guide===i} className="glass glass-action rounded-xl flex items-center gap-4 p-4 text-left">
              <Icon size={20} className="shrink-0 text-primary"/>
              <span><strong className="text-sm">{['Overview','Pitchbook','Q&A'][i]}</strong>
                <span className="block crm-note">{['Selling points and buyer priorities','Call openers and follow-ups','Objections and closing responses'][i]}</span>
              </span>
            </button>)}
        </div>
        {guide>=0 && <div className="border-t border-border pt-4 text-sm leading-relaxed">
          {guide===0 && <p>{activeWorkspace.id==='aivi-campus-os'?'Ask the placement team about student readiness, placement rates and upcoming recruitment drives. Use the walkthrough to connect interview practice to their next hiring cycle.':'Identify the decision maker, scope, review timeline and reporting requirements before proposing a plan.'}</p>}
          {(guide===1 || guide===2) && scripts.filter((_,i)=>guide===1?i<2:i>=2).map(item=><p className="mb-3" key={item.id}><strong className="block text-primary">{item.title}</strong>{item.body}</p>)}
          {guide===3 && <div><Button variant="outline" size="sm" onClick={()=>{setGuide(-1);setSaved('')}}>Close guide</Button><p className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap break-words">{saved}</p></div>}
        </div>}
      </section>
      {activeWorkspace.id==='aivi-campus-os' && <section className="glass rounded-xl p-5">
        <p className="crm-note">Annual campus pricing</p><h2 className="text-2xl font-bold">₹200 + GST</h2>
        <p className="crm-note">Per student per year. Confirm the student count after the demo. Plan prices below are the CRM estimates.</p>
      </section>}
      {/* Search & Stage Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-border bg-card p-3.5 shadow-2xs">
        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <Search
            size={16}
            strokeWidth={1.5}
            className="absolute left-3 top-2.5 text-muted-foreground"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search scripts, objections, pricing..."
            className="h-9 w-full rounded-[10px] border border-input bg-muted/40 pl-9 pr-3 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {['ALL', 'Stage 1–2', 'Stage 5–6', 'Objection handling'].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setStageChip(chip)
                if (stageParam) setSearchParams({})
              }}
              className={cn(
                'h-8 rounded-[10px] border px-3 text-[12px] font-medium transition-colors cursor-pointer',
                stageChip === chip
                  ? 'border-primary/25 bg-secondary text-primary'
                  : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {chip === 'ALL' ? 'All stages' : chip}
            </button>
          ))}
        </div>
      </div>

      {/* Plans Reference: Default Plan Highlighted with Gradient */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((p) => (
          <div
            key={p.id}
            className={
              p.isDefault
                ? 'brand-gradient rounded-[20px] p-4 text-white shadow-sm space-y-1'
                : 'rounded-[20px] border border-border bg-card p-4 shadow-2xs space-y-1'
            }
          >
            <p
              className={
                p.isDefault
                  ? 'text-[12px] font-medium text-white/80'
                  : 'text-[12px] font-medium text-muted-foreground'
              }
            >
              {p.name}
            </p>
            <p
              className={
                p.isDefault
                  ? 'text-[24px] font-bold text-white tabular-nums'
                  : 'text-[24px] font-bold text-foreground tabular-nums'
              }
            >
              {formatINR(p.priceInr)}
            </p>
            <p
              className={
                p.isDefault ? 'text-[12px] text-white/85' : 'text-[12px] text-primary'
              }
            >
              {p.isDefault ? 'Default plan' : 'Annual plan'}
            </p>
          </div>
        ))}
      </div>

      {/* Copy-Only Scripts */}
      <motion.div
        data-stagger=""
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 lg:grid-cols-3"
      >
        {filteredScripts.map((s) => (
          <motion.div
            key={s.id}
            variants={cardRiseVariants}
            {...hoverLiftMotion}
            className="flex flex-col justify-between rounded-[20px] border border-border bg-card p-5 shadow-2xs space-y-4"
          >
            <div className="space-y-2.5">
              <Badge variant="default">{s.stage}</Badge>
              <h2 className="text-[16px] font-semibold text-foreground">{s.title}</h2>
              <p className="text-[14px] leading-relaxed text-muted-foreground">{s.body}</p>
            </div>
            <Button
              variant="outline"
              onClick={() => copyText(s.title, s.body)}
              className="w-full"
            >
              <Copy size={16} strokeWidth={1.5} />
              Copy script
            </Button>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}
