import { formatINR } from '@/lib/format'
import type {
  CallLog,
  Lead,
  PlanDefinition,
  StageDefinition,
  StageId,
} from '@/types/app'

export const APP_TODAY_ISO = '2026-12-26'

export const GLOSSARY_TERMS = {
  mou: {
    term: 'MOU',
    text: 'Memorandum of Understanding — the formal agreement signed by the institution before rollout or billing.',
  },
  pilot: {
    term: 'Pilot',
    text: 'A 1-day or short-term live trial session run with students/users to prove value before full annual billing.',
  },
  stalled: {
    term: 'Stalled',
    text: 'An active lead with no call logged in the last 7 days.',
  },
  conversionRate: {
    term: 'Conversion rate',
    text: 'Percentage of active funnel leads (excluding Not Interested) that have reached Closed / Pilot Live (#7).',
  },
} as const

export const STAGE_GUIDES: Record<
  StageId,
  { whatHappens: string; exitCriteria: string }
> = {
  0: {
    whatHappens: 'Lead declined or disqualified for this cycle (excluded from active funnel maths).',
    exitCriteria: 'Re-open only if a new stakeholder or budget cycle begins.',
  },
  1: {
    whatHappens: 'New lead in the pool. First outreach call or email has not been completed yet.',
    exitCriteria: 'Speak with the decision maker or book a follow-up slot.',
  },
  2: {
    whatHappens: 'Initial contact made. Rep is following up to qualify needs and pitch a demo.',
    exitCriteria: 'Prospect agrees to review an email deck or schedule a demo.',
  },
  3: {
    whatHappens: 'Proposal, brochure, or pricing email has been sent to the stakeholder.',
    exitCriteria: 'Confirm receipt and lock a demo slot.',
  },
  4: {
    whatHappens: 'Prospect agreed to a demo; rep is coordinating date, time, and attendees.',
    exitCriteria: 'Confirm demo date/time and send calendar invite with meeting link.',
  },
  5: {
    whatHappens: 'Demo date and meeting link are confirmed with the decision maker.',
    exitCriteria: 'Complete the demo and send the MOU / MSA document.',
  },
  6: {
    whatHappens: 'MOU / MSA has been sent to the stakeholder for internal review.',
    exitCriteria: 'Confirm review timeline and follow up with Registrar or Finance.',
  },
  7: {
    whatHappens: 'Following up on the sent MOU / MSA to resolve questions and get sign-off.',
    exitCriteria: 'Signed agreement received from the institution.',
  },
  8: {
    whatHappens: 'MOU / MSA is signed. Preparing onboarding and pilot kickoff.',
    exitCriteria: 'Schedule the free pilot session or onboarding kickoff.',
  },
  9: {
    whatHappens: 'Free pilot session is scheduled or running live with students/users.',
    exitCriteria: 'Review pilot outcomes and move to final stage rollout.',
  },
  10: {
    whatHappens: 'Final stage deployment, billing, and full campus/account rollout.',
    exitCriteria: 'Track ongoing usage, expansion, and renewal.',
  },
}

export function getDaysBetweenIso(fromIso: string, toIso: string = APP_TODAY_ISO): number {
  const from = new Date(`${fromIso}T00:00:00`)
  const to = new Date(`${toIso}T00:00:00`)
  const diffMs = to.getTime() - from.getTime()
  return Math.round(diffMs / (1000 * 60 * 60 * 24))
}

export function getLastCallDateIso(
  leadId: string,
  callLogs: CallLog[]
): string | null {
  let latest: string | null = null
  for (const log of callLogs) {
    if (log.leadId !== leadId) continue
    const datePart = log.dateTime.slice(0, 10)
    if (!latest || datePart > latest) {
      latest = datePart
    }
  }
  return latest
}

export function getLeadDaysInStage(
  lead: Lead,
  callLogs: CallLog[],
  todayIso: string = APP_TODAY_ISO
): number {
  const lastCallIso = getLastCallDateIso(lead.id, callLogs)
  const anchorIso = lastCallIso ?? lead.nextCallback
  const diff = Math.abs(getDaysBetweenIso(anchorIso, todayIso))
  return Math.max(1, diff)
}

export function getLeadUrgencyReason(
  lead: Lead,
  callLogs: CallLog[],
  todayIso: string = APP_TODAY_ISO
): { label: string; tone: 'overdue' | 'today' | 'stalled' | 'upcoming' } {
  const daysOverdue = getDaysBetweenIso(lead.nextCallback, todayIso)
  if (daysOverdue > 0) {
    return {
      label: `Overdue ${daysOverdue}d`,
      tone: 'overdue',
    }
  }
  if (daysOverdue === 0) {
    return {
      label: 'Due today',
      tone: 'today',
    }
  }
  const lastCallIso = getLastCallDateIso(lead.id, callLogs)
  const daysSinceCall = lastCallIso
    ? getDaysBetweenIso(lastCallIso, todayIso)
    : null
  if (daysSinceCall !== null && daysSinceCall >= 7) {
    return {
      label: `Stalled ${daysSinceCall}d`,
      tone: 'stalled',
    }
  }
  const daysUntil = Math.abs(daysOverdue)
  return {
    label: daysUntil === 1 ? 'Due tomorrow' : `In ${daysUntil}d`,
    tone: 'upcoming',
  }
}

export interface SinceLastVisitSummary {
  windowDays: 7 | 30
  callsLogged: number
  decisionsMade: number
  newlyOverdue: Lead[]
  stageMovedLeads: Lead[]
  recentDecisions: Array<{ leadId: string; college: string; decision: string; rep: string }>
}

export function computeSinceLastVisit(
  leads: Lead[],
  callLogs: CallLog[],
  windowDays: 7 | 30,
  todayIso: string = APP_TODAY_ISO
): SinceLastVisitSummary {
  const cutoffDate = new Date(`${todayIso}T00:00:00`)
  cutoffDate.setDate(cutoffDate.getDate() - windowDays)
  const cutoffIso = cutoffDate.toISOString().slice(0, 10)

  const leadMap = new Map(leads.map((l) => [l.id, l]))
  const recentLogs = callLogs.filter((c) => c.dateTime.slice(0, 10) >= cutoffIso)
  const decisionsMade = recentLogs.filter(
    (c) => c.outcome === 'Connected' || c.outcome === 'Demo agreed'
  ).length

  const newlyOverdue = leads.filter(
    (l) =>
      l.stage !== 0 &&
      l.nextCallback < todayIso &&
      l.nextCallback >= cutoffIso
  )

  const activeMovedIds = new Set(
    recentLogs
      .filter((c) => {
        const l = leadMap.get(c.leadId)
        return l && l.stage >= 3
      })
      .map((c) => c.leadId)
  )
  const stageMovedLeads = Array.from(activeMovedIds)
    .map((id) => leadMap.get(id))
    .filter((l): l is Lead => Boolean(l))

  const recentDecisions = recentLogs
    .filter((c) => c.decision.trim().length > 0)
    .slice(0, 3)
    .map((c) => ({
      leadId: c.leadId,
      college: leadMap.get(c.leadId)?.college ?? c.contact,
      decision: c.decision,
      rep: c.rep,
    }))

  return {
    windowDays,
    callsLogged: recentLogs.length,
    decisionsMade,
    newlyOverdue,
    stageMovedLeads,
    recentDecisions,
  }
}

export interface NeedsAttentionItem {
  id: string
  title: string
  detail: string
  actionLabel: string
  route: string
  severity: 'high' | 'medium'
  filterState?: { stage?: string; view?: string }
}

export interface DashboardInsights {
  summarySentence: string
  needsAttention: NeedsAttentionItem[]
  kpiInsights: {
    signed: { delta: string; explanation: string }
    pipeline: { delta: string; explanation: string }
    callbacks: { delta: string; explanation: string }
    stalled: { delta: string; explanation: string }
  }
  chartTakeaways: {
    stageBars: string
    planBars: string
    velocity: string
  }
}

export function computeDashboardInsights(
  leads: Lead[],
  callLogs: CallLog[],
  stages: StageDefinition[],
  plans: PlanDefinition[],
  getPlan: (planId: Lead['plan']) => PlanDefinition,
  todayIso: string = APP_TODAY_ISO
): DashboardInsights {
  const funnelLeads = leads.filter((l) => l.stage !== 0)
  const signedLeads = funnelLeads.filter((l) => l.stage >= 8)
  const openLeads = funnelLeads.filter((l) => l.stage >= 1 && l.stage <= 7)
  const overdueLeads = funnelLeads.filter((l) => l.nextCallback < todayIso)
  const dueTodayLeads = funnelLeads.filter((l) => l.nextCallback === todayIso)

  const recentCallLeadIds = new Set(
    callLogs
      .filter((c) => getDaysBetweenIso(c.dateTime.slice(0, 10), todayIso) < 7)
      .map((c) => c.leadId)
  )
  const stalledLeads = funnelLeads.filter(
    (l) => !recentCallLeadIds.has(l.id)
  )

  const signedRev = signedLeads.reduce((s, l) => s + getPlan(l.plan).priceInr, 0)
  const openRev = openLeads.reduce((s, l) => s + getPlan(l.plan).priceInr, 0)

  // Bottleneck stage (#1-#6 with highest lead count)
  const stageCounts = stages
    .filter((s) => s.id >= 1 && s.id <= 6)
    .map((s) => ({
      stage: s,
      count: funnelLeads.filter((l) => l.stage === s.id).length,
      value: funnelLeads
        .filter((l) => l.stage === s.id)
        .reduce((acc, l) => acc + getPlan(l.plan).priceInr, 0),
    }))
  const topStage = stageCounts.sort((a, b) => b.count - a.count)[0]

  // Top plan by open value
  const planTotals = plans.map((p) => ({
    plan: p,
    value: funnelLeads
      .filter((l) => l.plan === p.id)
      .reduce((acc) => acc + p.priceInr, 0),
    count: funnelLeads.filter((l) => l.plan === p.id).length,
  }))
  const topPlan = [...planTotals].sort((a, b) => b.value - a.value)[0]

  // Recent 7d vs previous 7d call activity
  const last7Calls = callLogs.filter((c) => {
    const d = getDaysBetweenIso(c.dateTime.slice(0, 10), todayIso)
    return d >= 0 && d <= 7
  }).length
  const prev7Calls = callLogs.filter((c) => {
    const d = getDaysBetweenIso(c.dateTime.slice(0, 10), todayIso)
    return d > 7 && d <= 14
  }).length

  const summarySentence =
    overdueLeads.length > 0
      ? `${openLeads.length} active deals (${formatINR(openRev)}) are in motion, led by ${topStage?.stage.label ?? 'Start'}, while ${overdueLeads.length} overdue callbacks need follow-up first.`
      : `${openLeads.length} active deals (${formatINR(openRev)}) are on schedule with ${signedLeads.length} closed (${formatINR(signedRev)}).`

  const needsAttention: NeedsAttentionItem[] = []

  if (overdueLeads.length > 0) {
    const overdueVal = overdueLeads.reduce((s, l) => s + getPlan(l.plan).priceInr, 0)
    needsAttention.push({
      id: 'attn-overdue',
      title: `${overdueLeads.length} overdue callbacks`,
      detail: `${formatINR(overdueVal)} in pipeline has passed its scheduled callback date.`,
      actionLabel: 'Open Overdue',
      route: '/today',
      severity: 'high',
    })
  }

  if (stalledLeads.length > 0) {
    const stalledVal = stalledLeads.reduce((s, l) => s + getPlan(l.plan).priceInr, 0)
    needsAttention.push({
      id: 'attn-stalled',
      title: `${stalledLeads.length} stalled leads (7+ days)`,
      detail: `${formatINR(stalledVal)} has had no call logged in the last 7 days.`,
      actionLabel: 'Review Stalled',
      route: '/leads',
      severity: 'medium',
      filterState: { view: 'overdue' },
    })
  }

  if (topStage && topStage.count > 0) {
    needsAttention.push({
      id: 'attn-stage',
      title: `${topStage.count} leads concentrated in ${topStage.stage.label}`,
      detail: `${formatINR(topStage.value)} is sitting in Stage #${topStage.stage.id} — focus outreach here to move deals forward.`,
      actionLabel: 'View Stage',
      route: '/pipeline',
      severity: 'medium',
      filterState: { stage: String(topStage.stage.id) },
    })
  }

  const callsDeltaLabel =
    prev7Calls === 0
      ? 'Not enough data'
      : last7Calls === prev7Calls
        ? '0% vs prev 7d'
        : `${last7Calls > prev7Calls ? '+' : ''}${Math.round(((last7Calls - prev7Calls) / prev7Calls) * 100)}% vs prev 7d`

  const kpiInsights = {
    signed: {
      delta: signedLeads.length > 0 ? `${signedLeads.length} closed` : 'Not enough data',
      explanation:
        signedLeads.length > 0
          ? `${signedLeads.length} deals reached Closed / Pilot Live (#7), totaling ${formatINR(signedRev)}.`
          : 'Not enough closed deals in this filter to compare.',
    },
    pipeline: {
      delta: prev7Calls > 0 ? callsDeltaLabel : 'Not enough data',
      explanation:
        openLeads.length > 0
          ? `${openLeads.length} open deals across stages #1–#6; ${topStage?.stage.label ?? 'Start'} holds the most (${topStage?.count ?? 0}).`
          : 'No open deals match the current filter.',
    },
    callbacks: {
      delta:
        overdueLeads.length > 0
          ? `${overdueLeads.length} overdue`
          : dueTodayLeads.length > 0
            ? 'On track today'
            : 'Not enough data',
      explanation:
        overdueLeads.length > 0
          ? `${overdueLeads.length} callbacks are past due and ${dueTodayLeads.length} are scheduled for today.`
          : dueTodayLeads.length > 0
            ? `All ${dueTodayLeads.length} callbacks are due today with zero overdue.`
            : 'No callbacks are due today or overdue.',
    },
    stalled: {
      delta: stalledLeads.length > 0 ? `${stalledLeads.length} at risk` : 'Healthy',
      explanation:
        stalledLeads.length > 0
          ? `${stalledLeads.length} active leads have gone 7+ days without a logged call.`
          : 'Every active lead has recent call activity or an upcoming date.',
    },
  }

  const demoCount = funnelLeads.filter((l) => l.stage >= 4).length
  const winRate =
    funnelLeads.length > 0
      ? Math.round((signedLeads.length / funnelLeads.length) * 100)
      : 0

  const chartTakeaways = {
    stageBars: topStage
      ? `Most active leads (${topStage.count}) are in ${topStage.stage.label}. Click any bar to inspect those leads.`
      : 'Not enough data to summarize stage distribution.',
    planBars:
      topPlan && topPlan.value > 0
        ? `${topPlan.plan.name} drives the largest share (${formatINR(topPlan.value)} across ${topPlan.count} leads). Click a bar to filter.`
        : 'Not enough data to compare plan value.',
    velocity:
      funnelLeads.length > 0
        ? `${demoCount} of ${funnelLeads.length} active leads reached Scheduled Demo or higher (${winRate}% win rate).`
        : 'Not enough data to calculate conversion velocity.',
  }

  return {
    summarySentence,
    needsAttention: needsAttention.slice(0, 3),
    kpiInsights,
    chartTakeaways,
  }
}
