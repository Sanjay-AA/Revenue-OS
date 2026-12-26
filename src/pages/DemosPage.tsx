import { Calendar, Copy, ExternalLink, PhoneCall, Video } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LogCallSheet } from '@/components/calls/LogCallSheet'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import type { Lead } from '@/types/app'

function getMockMeetingLink(lead: Lead): string {
  const slug = lead.id.replace(/[^a-z0-9]/gi, '').slice(-6)
  return `https://meet.google.com/aiv-${slug}-os`
}

export function DemosPage() {
  const { activeWorkspace, workspaceLabels, leads, getPlan, showToast } = useApp()
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null)
  const [callingLead, setCallingLead] = useState<Lead | null>(null)

  const scheduledDemos = useMemo(
    () => leads.filter((l) => l.stage === 4),
    [leads]
  )

  const toBeScheduledDemos = useMemo(
    () => leads.filter((l) => l.stage === 2 || l.stage === 3),
    [leads]
  )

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
            const meetingLink = getMockMeetingLink(lead)
            const plan = getPlan(lead.plan)
            return (
              <div
                key={lead.id}
                tabIndex={0}
                onClick={() => setDrawerLead(lead)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setDrawerLead(lead)
                  }
                }}
                className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-muted/60 focus:bg-muted/70 focus:outline-none sm:flex-row sm:items-center sm:justify-between cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-[14px] font-semibold text-foreground">
                      {lead.college}
                    </p>
                    <Badge variant={isScheduled ? 'default' : 'outline'}>
                      {isScheduled ? '#4 Scheduled Demo' : 'Follow-up / Email Sent'}
                    </Badge>
                  </div>
                  <p className="text-[12px] text-muted-foreground tabular-nums">
                    {lead.contacts[0]?.name} · {lead.rep} · {formatINR(plan.priceInr)}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-[12px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1 font-medium text-foreground tabular-nums">
                      <Calendar size={14} strokeWidth={1.5} className="text-primary" />
                      {lead.nextCallback} · 11:00 AM IST
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-primary">
                      <Video size={14} strokeWidth={1.5} />
                      {meetingLink}
                    </span>
                  </div>
                </div>

                <div
                  className="flex shrink-0 items-center gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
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
      {/* Transparent Header (like Pipeline) */}
      <div className="flex flex-col gap-1">
        <p className="text-[12px] font-medium text-muted-foreground">
          {activeWorkspace.name} · Walkthroughs
        </p>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-foreground">
          Demos
        </h1>
      </div>

      {/* 1 Gradient Highlight Card + 1 Clean Card */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="brand-gradient rounded-[20px] p-5 text-white shadow-sm">
          <p className="text-[12px] font-medium text-white/80">Scheduled demos (#4)</p>
          <p className="mt-2 text-[32px] font-bold leading-none tabular-nums">
            {scheduledDemos.length}
          </p>
          <p className="mt-2 text-[12px] text-white/80">Confirmed slots with meeting links</p>
        </div>
        <div className="rounded-[20px] border border-border bg-card p-5">
          <p className="text-[12px] font-medium text-muted-foreground">
            To-be-scheduled (#2–#3)
          </p>
          <p className="mt-2 text-[32px] font-bold leading-none text-foreground tabular-nums">
            {toBeScheduledDemos.length}
          </p>
          <p className="mt-2 text-[12px] text-muted-foreground">Follow-up to lock demo slot</p>
        </div>
      </div>

      {renderDemoList(
        'Scheduled demos',
        '#4 Scheduled Demo · Confirmed date, time, and meeting link',
        scheduledDemos,
        true
      )}

      {renderDemoList(
        'To-be-scheduled demos',
        '#2 Follow-up Call & #3 Email Sent · Follow up to lock demo slot',
        toBeScheduledDemos,
        false
      )}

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
