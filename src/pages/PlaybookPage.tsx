import { Copy } from 'lucide-react'
import { motion } from 'motion/react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import {
  cardRiseVariants,
  hoverLiftMotion,
  staggerContainerVariants,
} from '@/lib/motion'

export function PlaybookPage() {
  const { activeWorkspace, workspaceLabels, plans, showToast } = useApp()

  const scripts =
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
        ]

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
        variants={staggerContainerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 lg:grid-cols-3"
      >
        {scripts.map((s) => (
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
