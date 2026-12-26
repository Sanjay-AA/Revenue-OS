import { generateWorkspaceDataset } from '@/data/mockGenerator'
import type {
  CallLog,
  Lead,
  NavItemConfig,
  NotificationItem,
  PlanDefinition,
  Rep,
  StageDefinition,
  UserProfile,
  Workspace,
  WorkspaceId,
} from '@/types/app'

export const STAGES: StageDefinition[] = [
  { id: 1, label: 'Start', shortLabel: 'Start', color: '#1CC8D8', category: 'early' },
  { id: 2, label: 'Follow-up Call', shortLabel: 'Follow-up Call', color: '#1677FF', category: 'early' },
  { id: 3, label: 'Email Sent', shortLabel: 'Email Sent', color: '#9B51E0', category: 'early' },
  { id: 4, label: 'Scheduled Demo', shortLabel: 'Scheduled Demo', color: '#F97316', category: 'demo' },
  { id: 5, label: 'Warm Lead', shortLabel: 'Warm Lead', color: '#F59E0B', category: 'demo' },
  { id: 6, label: 'MOU Signing', shortLabel: 'MOU Signing', color: '#F43F5E', category: 'mou' },
  { id: 7, label: 'Closed / Pilot Live', shortLabel: 'Closed / Pilot Live', color: '#10B981', category: 'closing' },
  { id: 8, label: 'Not Interested', shortLabel: 'Not Interested', color: '#64748B', category: 'inactive' },
]

export const CAMPUS_PLANS: PlanDefinition[] = [
  { id: 'starter', name: 'Starter', priceInr: 99999 },
  { id: 'growth', name: 'Growth', priceInr: 179999 },
  { id: 'pro-flagship', name: 'Pro Flagship', priceInr: 249999, isDefault: true },
  { id: 'university-enterprise', name: 'University Enterprise', priceInr: 450000 },
]

export const HACKMYWEBSITE_PLANS: PlanDefinition[] = [
  { id: 'starter', name: 'Essential Audit', priceInr: 99999 },
  { id: 'growth', name: 'Growth Shield', priceInr: 179999 },
  { id: 'pro-flagship', name: 'Pro Red Team', priceInr: 249999, isDefault: true },
  { id: 'university-enterprise', name: 'Enterprise SOC', priceInr: 450000 },
]

export const WORKSPACES: Workspace[] = [
  {
    id: 'aivi-campus-os',
    name: 'AIVI Campus OS',
    subtitle: 'Higher-Ed Revenue',
    shortCode: 'AC',
    accentColor: '#6D28D9',
    labels: {
      entitySingular: 'College',
      entityPlural: 'Colleges',
      addEntityLabel: 'Add College',
      planLabel: 'Campus Plan',
      partnerLabel: 'Academic Partner',
      repLabel: 'Campus Rep',
      dealsLabel: 'Deals & MOU',
    },
    plans: CAMPUS_PLANS,
  },
  {
    id: 'hackmywebsite-io',
    name: 'HackMyWebsite.io',
    subtitle: 'Security & Audits',
    shortCode: 'HW',
    accentColor: '#DB2777',
    labels: {
      entitySingular: 'Account',
      entityPlural: 'Accounts',
      addEntityLabel: 'Add Account',
      planLabel: 'Audit Plan',
      partnerLabel: 'Channel Partner',
      repLabel: 'Security AE',
      dealsLabel: 'Deals & MSA',
    },
    plans: HACKMYWEBSITE_PLANS,
  },
]

export const INITIAL_WORKSPACE_DATA: Record<
  WorkspaceId,
  { reps: Rep[]; leads: Lead[]; callLogs: CallLog[] }
> = {
  'aivi-campus-os': generateWorkspaceDataset('aivi-campus-os'),
  'hackmywebsite-io': generateWorkspaceDataset('hackmywebsite-io'),
}

export const MOCK_USER: UserProfile = {
  id: 'usr_01',
  name: 'Sanjay Kumar',
  email: 'sanjay@aivi.ai',
  initials: 'SK',
  titleByRole: {
    Admin: 'Revenue Admin',
    Associate: 'Campus Associate',
  },
}

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_1',
    title: 'Demo confirmed with SRM Institute',
    description: 'Scheduled for tomorrow at 11:00 AM IST.',
    timeAgo: '12m ago',
    unread: true,
    workspaceId: 'aivi-campus-os',
  },
  {
    id: 'notif_2',
    title: 'MOU draft uploaded',
    description: 'VIT Vellore legal team shared v2.',
    timeAgo: '1h ago',
    unread: true,
    workspaceId: 'aivi-campus-os',
  },
  {
    id: 'notif_3',
    title: 'New inbound audit request',
    description: 'FinPulse Technologies requested a Pro Red Team scope.',
    timeAgo: '3h ago',
    unread: true,
    workspaceId: 'hackmywebsite-io',
  },
]

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'today', label: 'Today', path: '/today', section: 'WORK' },
  { id: 'pipeline', label: 'Pipeline', path: '/pipeline', section: 'WORK' },
  { id: 'leads', label: 'Leads', path: '/leads', section: 'WORK' },
  { id: 'demos', label: 'Demos', path: '/demos', section: 'WORK' },
  { id: 'deals-mou', label: 'Deals & MOU', path: '/deals-mou', section: 'WORK' },
  { id: 'dashboard', label: 'Dashboard', path: '/dashboard', section: 'INSIGHTS' },
  { id: 'attendance', label: 'Attendance', path: '/attendance', section: 'MANAGE', adminOnly: true },
  { id: 'team', label: 'Team', path: '/team', section: 'MANAGE', adminOnly: true },
  { id: 'playbook', label: 'Playbook', path: '/playbook', section: 'BOTTOM' },
  { id: 'settings', label: 'Settings', path: '/settings', section: 'BOTTOM' },
]

export const PAGE_TITLES: Record<string, string> = {
  '/today': 'Today',
  '/pipeline': 'Pipeline',
  '/leads': 'Leads',
  '/demos': 'Demos',
  '/deals-mou': 'Deals & MOU',
  '/dashboard': 'Dashboard',
  '/attendance': 'Attendance',
  '/team': 'Team',
  '/playbook': 'Playbook',
  '/settings': 'Settings',
}
