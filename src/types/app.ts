export type UserRole = 'Admin' | 'Associate'

export type WorkspaceId = 'aivi-campus-os' | 'hackmywebsite-io'

export type StageId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

export interface StageDefinition {
  id: StageId
  label: string
  shortLabel: string
  color: string
  category: 'inactive' | 'early' | 'demo' | 'mou' | 'closing'
}

export type CampusPlanId =
  | 'starter'
  | 'growth'
  | 'pro-flagship'
  | 'university-enterprise'

export interface PlanDefinition {
  id: CampusPlanId
  name: string
  priceInr: number
  isDefault?: boolean
}

export type CollegeTier = 'Tier 1' | 'Tier 2' | 'Tier 3'

export type CollegeType =
  | 'Engineering'
  | 'University'
  | 'Arts & Science'
  | 'Management'
  | 'Autonomous'
  | 'SaaS'
  | 'FinTech'
  | 'E-Commerce'
  | 'Healthcare'
  | 'EdTech'

export interface LeadContact {
  id: string
  name: string
  role: string
  email: string
  maskedPhone: string
  isPrimary?: boolean
}

export interface Appointment {
  id: string
  title: string
  start: string
  link?: string
  leadId?: string
  workspaceId: WorkspaceId
}

export interface Lead {
  demoStart?: string
  demoLink?: string
  demoCompleted?: boolean
  students?: number
  id: string
  workspaceId: WorkspaceId
  college: string
  city: string
  state: string
  tier: CollegeTier
  type: CollegeType
  contacts: LeadContact[]
  maskedPhone: string
  plan: CampusPlanId
  partner: string
  stage: StageId
  rep: string
  nextCallback: string
}

export interface Rep {
  id: string
  workspaceId: WorkspaceId
  name: string
  email: string
  initials: string
  role: UserRole
  territory: string
  phone: string
  active: boolean
}

export type CallOutcome =
  | 'Connected'
  | 'No answer'
  | 'Call back'
  | 'Demo agreed'
  | 'Not interested'

export interface CallLog {
  id: string
  workspaceId: WorkspaceId
  leadId: string
  rep: string
  contact: string
  dateTime: string
  durationSeconds: number
  outcome: CallOutcome
  discussion: string
  decision: string
  nextStep: string
  nextStepOwner: string
  nextStepDueDate: string
  notInterestedReason?: string
  stageAfter?: StageId
  demoDateTime?: string
}

export interface WorkspaceLabels {
  entitySingular: string
  entityPlural: string
  addEntityLabel: string
  planLabel: string
  partnerLabel: string
  repLabel: string
  dealsLabel: string
}

export interface Workspace {
  id: WorkspaceId
  name: string
  subtitle: string
  shortCode: string
  accentColor: string
  labels: WorkspaceLabels
  plans: PlanDefinition[]
}

export interface UserProfile {
  id: string
  name: string
  email: string
  initials: string
  titleByRole: Record<UserRole, string>
}

export interface NotificationItem {
  id: string
  title: string
  description: string
  timeAgo: string
  unread: boolean
  workspaceId: WorkspaceId
}

export type NavSection = 'WORK' | 'INSIGHTS' | 'MANAGE' | 'BOTTOM'

export type AttendanceStatus = 'Present' | 'Late' | 'Absent' | 'Signed out'

export interface AttendanceRecord {
  repId: string
  repName: string
  role: UserRole
  territory: string
  status: AttendanceStatus
  signInTimeIst: string | null
  signOutTimeIst: string | null
}

export interface NavItemConfig {
  id: string
  label: string
  path: string
  section: NavSection
  adminOnly?: boolean
}
