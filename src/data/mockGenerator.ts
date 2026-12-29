import type {
  CallLog,
  CallOutcome,
  CampusPlanId,
  CollegeTier,
  CollegeType,
  Lead,
  Rep,
  StageId,
  WorkspaceId,
} from '@/types/app'

interface WorkspaceSeedConfig {
  entities: Array<{
    name: string
    city: string
    state: string
    tier: CollegeTier
    type: CollegeType
  }>
  reps: Array<{
    name: string
    email: string
    initials: string
    role: 'Admin' | 'Associate'
    territory: string
    phone: string
  }>
  partners: string[]
  contactRoles: string[]
  contactFirstNames: string[]
  contactLastNames: string[]
  discussions: string[]
  decisions: string[]
  nextSteps: string[]
}

const CAMPUS_SEED: WorkspaceSeedConfig = {
  entities: [
    { name: 'SRM Institute of Science & Technology', city: 'Chennai', state: 'Tamil Nadu', tier: 'Tier 1', type: 'University' },
    { name: 'VIT Vellore', city: 'Vellore', state: 'Tamil Nadu', tier: 'Tier 1', type: 'University' },
    { name: 'RV College of Engineering', city: 'Bengaluru', state: 'Karnataka', tier: 'Tier 1', type: 'Engineering' },
    { name: 'PSG College of Technology', city: 'Coimbatore', state: 'Tamil Nadu', tier: 'Tier 1', type: 'Autonomous' },
    { name: 'MIT World Peace University', city: 'Pune', state: 'Maharashtra', tier: 'Tier 1', type: 'University' },
    { name: 'Manipal Institute of Technology', city: 'Manipal', state: 'Karnataka', tier: 'Tier 1', type: 'Engineering' },
    { name: 'Thapar Institute of Engineering', city: 'Patiala', state: 'Punjab', tier: 'Tier 1', type: 'University' },
    { name: 'BMS College of Engineering', city: 'Bengaluru', state: 'Karnataka', tier: 'Tier 1', type: 'Autonomous' },
    { name: 'SSN College of Engineering', city: 'Chennai', state: 'Tamil Nadu', tier: 'Tier 1', type: 'Engineering' },
    { name: 'PES University', city: 'Bengaluru', state: 'Karnataka', tier: 'Tier 1', type: 'University' },
    { name: 'COEP Technological University', city: 'Pune', state: 'Maharashtra', tier: 'Tier 1', type: 'University' },
    { name: 'KIIT University', city: 'Bhubaneswar', state: 'Odisha', tier: 'Tier 2', type: 'University' },
    { name: 'Amity University Noida', city: 'Noida', state: 'Uttar Pradesh', tier: 'Tier 2', type: 'University' },
    { name: 'Chitkara University', city: 'Rajpura', state: 'Punjab', tier: 'Tier 2', type: 'University' },
    { name: 'Bannari Amman Institute of Technology', city: 'Erode', state: 'Tamil Nadu', tier: 'Tier 2', type: 'Autonomous' },
    { name: 'Kumaraguru College of Technology', city: 'Coimbatore', state: 'Tamil Nadu', tier: 'Tier 2', type: 'Autonomous' },
    { name: 'Rajalakshmi Engineering College', city: 'Chennai', state: 'Tamil Nadu', tier: 'Tier 2', type: 'Engineering' },
    { name: 'Ramaiah Institute of Technology', city: 'Bengaluru', state: 'Karnataka', tier: 'Tier 1', type: 'Autonomous' },
    { name: 'KJ Somaiya College of Engineering', city: 'Mumbai', state: 'Maharashtra', tier: 'Tier 1', type: 'Autonomous' },
    { name: 'DJ Sanghvi College of Engineering', city: 'Mumbai', state: 'Maharashtra', tier: 'Tier 1', type: 'Engineering' },
    { name: 'Nirma University', city: 'Ahmedabad', state: 'Gujarat', tier: 'Tier 1', type: 'University' },
    { name: 'Graphic Era University', city: 'Dehradun', state: 'Uttarakhand', tier: 'Tier 2', type: 'University' },
    { name: 'Chandigarh University', city: 'Mohali', state: 'Punjab', tier: 'Tier 2', type: 'University' },
    { name: 'Lovely Professional University', city: 'Phagwara', state: 'Punjab', tier: 'Tier 2', type: 'University' },
    { name: 'Galgotias University', city: 'Greater Noida', state: 'Uttar Pradesh', tier: 'Tier 2', type: 'University' },
    { name: 'Symbiosis Institute of Technology', city: 'Pune', state: 'Maharashtra', tier: 'Tier 1', type: 'Engineering' },
    { name: 'Christ University', city: 'Bengaluru', state: 'Karnataka', tier: 'Tier 1', type: 'University' },
    { name: 'Loyola College', city: 'Chennai', state: 'Tamil Nadu', tier: 'Tier 1', type: 'Arts & Science' },
    { name: 'St. Xavier’s College', city: 'Mumbai', state: 'Maharashtra', tier: 'Tier 1', type: 'Arts & Science' },
    { name: 'Kalinga Institute of Social Sciences', city: 'Bhubaneswar', state: 'Odisha', tier: 'Tier 3', type: 'University' },
    { name: 'CVR College of Engineering', city: 'Hyderabad', state: 'Telangana', tier: 'Tier 2', type: 'Autonomous' },
    { name: 'CBIT Hyderabad', city: 'Hyderabad', state: 'Telangana', tier: 'Tier 1', type: 'Autonomous' },
    { name: 'VNR Vignana Jyothi Institute', city: 'Hyderabad', state: 'Telangana', tier: 'Tier 2', type: 'Autonomous' },
    { name: 'LNCT Bhopal', city: 'Bhopal', state: 'Madhya Pradesh', tier: 'Tier 2', type: 'Engineering' },
    { name: 'Medicaps University', city: 'Indore', state: 'Madhya Pradesh', tier: 'Tier 3', type: 'University' },
    { name: 'JECRC University', city: 'Jaipur', state: 'Rajasthan', tier: 'Tier 2', type: 'University' },
    { name: 'Poornima College of Engineering', city: 'Jaipur', state: 'Rajasthan', tier: 'Tier 3', type: 'Engineering' },
    { name: 'Heritage Institute of Technology', city: 'Kolkata', state: 'West Bengal', tier: 'Tier 2', type: 'Autonomous' },
    { name: 'Techno India University', city: 'Kolkata', state: 'West Bengal', tier: 'Tier 2', type: 'University' },
    { name: 'XIME Bengaluru', city: 'Bengaluru', state: 'Karnataka', tier: 'Tier 2', type: 'Management' },
  ],
  reps: [
    { name: 'Sanjay Kumar', email: 'sanjay@aivi.ai', initials: 'SK', role: 'Admin', territory: 'South India', phone: '+91 98401 11201' },
    { name: 'Ananya Iyer', email: 'ananya@aivi.ai', initials: 'AI', role: 'Associate', territory: 'Tamil Nadu & Kerala', phone: '+91 98402 22415' },
    { name: 'Rohan Deshmukh', email: 'rohan@aivi.ai', initials: 'RD', role: 'Associate', territory: 'Maharashtra & Gujarat', phone: '+91 98203 33619' },
    { name: 'Meera Nair', email: 'meera@aivi.ai', initials: 'MN', role: 'Associate', territory: 'Karnataka & Telangana', phone: '+91 98860 44822' },
    { name: 'Vikramjit Singh', email: 'vikram@aivi.ai', initials: 'VS', role: 'Associate', territory: 'North & East India', phone: '+91 98112 55930' },
  ],
  partners: ['Direct Campus', 'AICTE Network', 'EdTech Alliance', 'NASSCOM Futureskills', 'Alumni Referral'],
  contactRoles: ['Dean - Placements', 'Training & Placement Officer', 'Vice Chancellor', 'Head of Department (CSE)', 'Director - Innovation'],
  contactFirstNames: ['Arvind', 'Priya', 'Karthik', 'Neha', 'Suresh', 'Divya', 'Rajesh', 'Kavitha', 'Prakash', 'Sneha'],
  contactLastNames: ['Subramanian', 'Menon', 'Kulkarni', 'Sharma', 'Rao', 'Patel', 'Verma', 'Chatterjee', 'Reddy', 'Joshi'],
  discussions: [
    'Reviewed placement readiness metrics and AI mock interview adoption.',
    'Discussed Pro Flagship rollout for final-year engineering cohorts.',
    'Shared pricing breakdown and pilot session schedule with T&P cell.',
    'Addressed legal clauses in draft MOU and annual seat licensing.',
    'Walked through live campus analytics dashboard and recruiter portal.',
  ],
  decisions: [
    'Shortlisted Pro Flagship plan for 600+ final-year students.',
    'Approved 1-day free pilot session for CSE & IT departments.',
    'Escalated MOU draft to Registrar for sign-off.',
    'Requested follow-up demo with Dean and placement coordinators.',
    'Deferred to next academic semester budget cycle.',
  ],
  nextSteps: [
    'Send updated MOU PDF with revised payment milestones.',
    'Confirm demo slot with Placement Cell & HoD.',
    'Schedule free pilot session onboarding call.',
    'Follow up on signed MOU scan.',
    'Share case study from peer Tier 1 campus.',
  ],
}

const HACKMYWEBSITE_SEED: WorkspaceSeedConfig = {
  entities: [
    { name: 'FinPulse Technologies', city: 'Bengaluru', state: 'Karnataka', tier: 'Tier 1', type: 'FinTech' },
    { name: 'PaySetu Systems', city: 'Mumbai', state: 'Maharashtra', tier: 'Tier 1', type: 'FinTech' },
    { name: 'CloudKart Commerce', city: 'Gurugram', state: 'Haryana', tier: 'Tier 1', type: 'E-Commerce' },
    { name: 'MedVault Diagnostics', city: 'Hyderabad', state: 'Telangana', tier: 'Tier 1', type: 'Healthcare' },
    { name: 'StackOrbit SaaS', city: 'Pune', state: 'Maharashtra', tier: 'Tier 1', type: 'SaaS' },
    { name: 'LearnGrid EdTech', city: 'Noida', state: 'Uttar Pradesh', tier: 'Tier 2', type: 'EdTech' },
    { name: 'QuickLedger AI', city: 'Bengaluru', state: 'Karnataka', tier: 'Tier 1', type: 'FinTech' },
    { name: 'ShopSwift Retail', city: 'Chennai', state: 'Tamil Nadu', tier: 'Tier 2', type: 'E-Commerce' },
    { name: 'CareBridge Health', city: 'Mumbai', state: 'Maharashtra', tier: 'Tier 1', type: 'Healthcare' },
    { name: 'DataFlow Analytics', city: 'Hyderabad', state: 'Telangana', tier: 'Tier 1', type: 'SaaS' },
    { name: 'CredMint Lending', city: 'Bengaluru', state: 'Karnataka', tier: 'Tier 1', type: 'FinTech' },
    { name: 'PrepNest Academy', city: 'Jaipur', state: 'Rajasthan', tier: 'Tier 3', type: 'EdTech' },
    { name: 'Shipzy Logistics', city: 'Delhi', state: 'Delhi', tier: 'Tier 2', type: 'SaaS' },
    { name: 'VitalCare Clinics', city: 'Kochi', state: 'Kerala', tier: 'Tier 2', type: 'Healthcare' },
    { name: 'BazaarBay Online', city: 'Surat', state: 'Gujarat', tier: 'Tier 2', type: 'E-Commerce' },
    { name: 'VaultPay Solutions', city: 'Pune', state: 'Maharashtra', tier: 'Tier 1', type: 'FinTech' },
    { name: 'MetricPulse Cloud', city: 'Bengaluru', state: 'Karnataka', tier: 'Tier 1', type: 'SaaS' },
    { name: 'SkillForge Labs', city: 'Chennai', state: 'Tamil Nadu', tier: 'Tier 2', type: 'EdTech' },
    { name: 'DocuSafe Systems', city: 'Mumbai', state: 'Maharashtra', tier: 'Tier 2', type: 'SaaS' },
    { name: 'ArogyaLink Telemed', city: 'Ahmedabad', state: 'Gujarat', tier: 'Tier 2', type: 'Healthcare' },
    { name: 'TrendHive D2C', city: 'Mumbai', state: 'Maharashtra', tier: 'Tier 2', type: 'E-Commerce' },
    { name: 'NeoBanker India', city: 'Bengaluru', state: 'Karnataka', tier: 'Tier 1', type: 'FinTech' },
    { name: 'CodeCraft Cloud', city: 'Hyderabad', state: 'Telangana', tier: 'Tier 2', type: 'SaaS' },
    { name: 'CampusBridge Portal', city: 'Pune', state: 'Maharashtra', tier: 'Tier 3', type: 'EdTech' },
    { name: 'FreshCart Express', city: 'Noida', state: 'Uttar Pradesh', tier: 'Tier 2', type: 'E-Commerce' },
    { name: 'PulsePoint Health', city: 'Chennai', state: 'Tamil Nadu', tier: 'Tier 2', type: 'Healthcare' },
    { name: 'ZeroTrust Ops', city: 'Bengaluru', state: 'Karnataka', tier: 'Tier 1', type: 'SaaS' },
    { name: 'RupeeFlow Payments', city: 'Mumbai', state: 'Maharashtra', tier: 'Tier 1', type: 'FinTech' },
    { name: 'BrightMinds Live', city: 'Kolkata', state: 'West Bengal', tier: 'Tier 3', type: 'EdTech' },
    { name: 'StyleLoop Fashion', city: 'Gurugram', state: 'Haryana', tier: 'Tier 2', type: 'E-Commerce' },
    { name: 'ClinixOne Tech', city: 'Bengaluru', state: 'Karnataka', tier: 'Tier 2', type: 'Healthcare' },
    { name: 'DeployHQ SaaS', city: 'Pune', state: 'Maharashtra', tier: 'Tier 1', type: 'SaaS' },
    { name: 'TaxEase India', city: 'Delhi', state: 'Delhi', tier: 'Tier 2', type: 'FinTech' },
    { name: 'KiddoLearn App', city: 'Indore', state: 'Madhya Pradesh', tier: 'Tier 3', type: 'EdTech' },
    { name: 'CraftBox Store', city: 'Jaipur', state: 'Rajasthan', tier: 'Tier 3', type: 'E-Commerce' },
    { name: 'BioTrack Labs', city: 'Hyderabad', state: 'Telangana', tier: 'Tier 2', type: 'Healthcare' },
    { name: 'SyncGrid API', city: 'Bengaluru', state: 'Karnataka', tier: 'Tier 1', type: 'SaaS' },
    { name: 'WealthSpark Advisory', city: 'Mumbai', state: 'Maharashtra', tier: 'Tier 1', type: 'FinTech' },
    { name: 'ExamEdge Online', city: 'Patna', state: 'Bihar', tier: 'Tier 3', type: 'EdTech' },
    { name: 'OmniMart Retail', city: 'Chandigarh', state: 'Chandigarh', tier: 'Tier 2', type: 'E-Commerce' },
  ],
  reps: [
    { name: 'Aarav Mehta', email: 'aarav@hackmywebsite.io', initials: 'AM', role: 'Admin', territory: 'West & Enterprise', phone: '+91 98201 66101' },
    { name: 'Nisha Kapoor', email: 'nisha@hackmywebsite.io', initials: 'NK', role: 'Associate', territory: 'Bengaluru & South', phone: '+91 98450 77214' },
    { name: 'Kabir Malhotra', email: 'kabir@hackmywebsite.io', initials: 'KM', role: 'Associate', territory: 'NCR & North', phone: '+91 98104 88329' },
    { name: 'Tanvi Joshi', email: 'tanvi@hackmywebsite.io', initials: 'TJ', role: 'Associate', territory: 'Mumbai & Pune', phone: '+91 98215 99438' },
    { name: 'Devansh Rao', email: 'devansh@hackmywebsite.io', initials: 'DR', role: 'Associate', territory: 'Hyderabad & Tier 2', phone: '+91 98490 10547' },
  ],
  partners: ['Direct Inbound', 'AWS Partner Network', 'VC Portfolio Referral', 'CERT-In Channel', 'Founder Network'],
  contactRoles: ['CTO', 'VP Engineering', 'CISO', 'Head of DevSecOps', 'Founder & CEO'],
  contactFirstNames: ['Siddharth', 'Riya', 'Aditya', 'Pooja', 'Nikhil', 'Ishita', 'Varun', 'Anjali', 'Karan', 'Shreya'],
  contactLastNames: ['Agarwal', 'Bhatia', 'Chopra', 'Desai', 'Gandhi', 'Kapoor', 'Malhotra', 'Mehta', 'Saxena', 'Trivedi'],
  discussions: [
    'Scoped OWASP Top 10 web & API penetration test requirements.',
    'Reviewed SOC2 Type II compliance timeline and remediation SLA.',
    'Discussed quarterly re-testing under Pro Flagship retainer.',
    'Aligned on NDA, MSA, and staging environment access.',
    'Demonstrated automated vulnerability triage report format.',
  ],
  decisions: [
    'Approved Pro Flagship audit scope for 3 production apps.',
    'Requested technical scoping call with DevSecOps lead.',
    'MSA under review by legal counsel.',
    'Scheduled live vulnerability walkthrough demo.',
    'Budget frozen until next quarter.',
  ],
  nextSteps: [
    'Send signed NDA and scoping questionnaire.',
    'Confirm staging credentials and IP whitelisting.',
    'Deliver executive audit proposal PDF.',
    'Schedule kickoff call with security engineers.',
    'Follow up on MSA redlines.',
  ],
}

const PLAN_DISTRIBUTION: CampusPlanId[] = [
  'pro-flagship',
  'pro-flagship',
  'growth',
  'starter',
  'university-enterprise',
  'pro-flagship',
  'growth',
  'pro-flagship',
]

const STAGE_DISTRIBUTION: StageId[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0,
  1, 2, 3, 4, 5, 6, 7, 2, 3, 4, 5, 6, 8, 1, 2, 3, 4, 5, 10, 0,
]

const OUTCOMES: CallOutcome[] = [
  'Connected',
  'Call back',
  'Demo agreed',
  'No answer',
  'Call back',
  'Connected',
  'Demo agreed',
  'Not interested',
]

function maskPhone(seedIndex: number): string {
  const prefix = 90 + (seedIndex % 9)
  const suffix = String(100 + ((seedIndex * 37) % 899)).padStart(3, '0')
  return `+91 ${prefix}••• ••${suffix}`
}

function isoDateOffset(baseDateIso: string, dayOffset: number): string {
  const d = new Date(baseDateIso)
  d.setDate(d.getDate() + dayOffset)
  return d.toISOString().slice(0, 10)
}

function isoDateTimeOffset(baseDateIso: string, dayOffset: number, hour: number, minute: number): string {
  const d = new Date(baseDateIso)
  d.setDate(d.getDate() + dayOffset)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

export function generateWorkspaceDataset(workspaceId: WorkspaceId): {
  reps: Rep[]
  leads: Lead[]
  callLogs: CallLog[]
} {
  const seed = workspaceId === 'aivi-campus-os' ? CAMPUS_SEED : HACKMYWEBSITE_SEED
  const prefix = workspaceId === 'aivi-campus-os' ? 'ac' : 'hw'
  const baseDate = '2026-12-26T09:00:00+05:30'

  const reps: Rep[] = seed.reps.map((r, idx) => ({
    id: `${prefix}_rep_${idx + 1}`,
    workspaceId,
    name: r.name,
    email: r.email,
    initials: r.initials,
    role: r.role,
    territory: r.territory,
    phone: r.phone,
    active: true,
  }))

  const leads: Lead[] = seed.entities.map((entity, idx) => {
    const first = seed.contactFirstNames[idx % seed.contactFirstNames.length]
    const last = seed.contactLastNames[(idx * 3) % seed.contactLastNames.length]
    const secondaryFirst = seed.contactFirstNames[(idx + 4) % seed.contactFirstNames.length]
    const secondaryLast = seed.contactLastNames[(idx + 2) % seed.contactLastNames.length]
    const primaryPhone = maskPhone(idx + 11)
    const secondaryPhone = maskPhone(idx + 51)
    const rep = reps[idx % reps.length]
    const domain = entity.name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)

    // Spread callbacks around today (2026-12-26) so Today has actionable items
    const callbackOffset = (idx % 7) - 2

    return {
      id: `${prefix}_lead_${String(idx + 1).padStart(2, '0')}`,
      workspaceId,
      college: entity.name,
      city: entity.city,
      state: entity.state,
      tier: entity.tier,
      type: entity.type,
      contacts: [
        {
          id: `${prefix}_c_${idx + 1}_1`,
          name: `${first} ${last}`,
          role: seed.contactRoles[idx % seed.contactRoles.length],
          email: `${first.toLowerCase()}.${last.toLowerCase()}@${domain}.in`,
          maskedPhone: primaryPhone,
          isPrimary: true,
        },
        {
          id: `${prefix}_c_${idx + 1}_2`,
          name: `${secondaryFirst} ${secondaryLast}`,
          role: seed.contactRoles[(idx + 1) % seed.contactRoles.length],
          email: `${secondaryFirst.toLowerCase()}@${domain}.in`,
          maskedPhone: secondaryPhone,
          isPrimary: false,
        },
      ],
      maskedPhone: primaryPhone,
      plan: PLAN_DISTRIBUTION[idx % PLAN_DISTRIBUTION.length],
      partner: seed.partners[idx % seed.partners.length],
      stage: STAGE_DISTRIBUTION[idx % STAGE_DISTRIBUTION.length],
      rep: rep.name,
      nextCallback: isoDateOffset(baseDate, callbackOffset),
    }
  })

  const callLogs: CallLog[] = Array.from({ length: 80 }, (_, idx) => {
    const lead = leads[idx % leads.length]
    const rep = reps[idx % reps.length]
    const contact = lead.contacts[idx % lead.contacts.length]
    const outcome = OUTCOMES[idx % OUTCOMES.length]
    const dayOffset = -Math.floor(idx / 4)
    const hour = 9 + (idx % 9)
    const minute = (idx * 15) % 60

    return {
      id: `${prefix}_call_${String(idx + 1).padStart(3, '0')}`,
      workspaceId,
      leadId: lead.id,
      rep: rep.name,
      contact: contact.name,
      dateTime: isoDateTimeOffset(baseDate, dayOffset, hour, minute),
      durationSeconds: outcome === 'No answer' ? 18 : 120 + ((idx * 43) % 420),
      outcome,
      discussion: seed.discussions[idx % seed.discussions.length],
      decision: seed.decisions[idx % seed.decisions.length],
      nextStep: seed.nextSteps[idx % seed.nextSteps.length],
      nextStepOwner: idx % 3 === 0 ? contact.name : rep.name,
      nextStepDueDate: isoDateOffset(baseDate, (idx % 5) + 1),
    }
  })

  return { reps, leads, callLogs }
}
