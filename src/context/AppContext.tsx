import type { Appointment } from '@/types/app'
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  INITIAL_WORKSPACE_DATA,
  MOCK_NOTIFICATIONS,
  STAGES,
  WORKSPACES,
} from '@/data/mockData'
import type {
  AttendanceRecord,
  AttendanceStatus,
  CallLog,
  CampusPlanId,
  Lead,
  NotificationItem,
  PlanDefinition,
  Rep,
  StageDefinition,
  StageId,
  UserRole,
  Workspace,
  WorkspaceId,
  WorkspaceLabels,
} from '@/types/app'

export interface NewLeadInput {
  college: string
  city: string
  state: string
  tier: Lead['tier']
  type: Lead['type']
  contactName: string
  contactRole: string
  contactEmail: string
  maskedPhone: string
  plan?: CampusPlanId
  partner: string
  stage?: StageId
  rep: string
  nextCallback: string
}

export interface NewCallLogInput {
  leadId: string
  rep: string
  contact: string
  dateTime: string
  durationSeconds: number
  outcome: CallLog['outcome']
  discussion: string
  decision: string
  nextStep: string
  nextStepOwner: string
  nextStepDueDate: string
  notInterestedReason?: string
  stageAfter?: StageId
  demoDateTime?: string
}

export interface ToastMessage {
  id: string
  title: string
  description?: string
  onUndo?: () => void
}

export interface ChecklistState {
  signedIn: boolean
  madeCall: boolean
  loggedCall: boolean
  movedStage: boolean
}

export type ThemeMode = 'light' | 'dark' | 'yellow' | 'gradient'

interface AppContextValue {
  // Shell & Session state
  theme: ThemeMode
  role: UserRole
  setRole: (role: UserRole) => void
  workspaceId: WorkspaceId
  setWorkspaceId: (id: WorkspaceId) => void
  activeWorkspace: Workspace
  workspaceLabels: WorkspaceLabels
  navigation: 'left' | 'top'
  setNavigation: (layout: 'left' | 'top') => void
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void
  isLoading: boolean
  error: string | null
  retryLoad: () => void
  commandOpen: boolean
  setCommandOpen: (open: boolean) => void
  addCollegeOpen: boolean
  setAddCollegeOpen: (open: boolean) => void
  signedOut: boolean
  setSignedOut: (signedOut: boolean) => void

  // Notifications
  notifications: NotificationItem[]
  unreadCount: number
  markAllNotificationsRead: () => void

  // Unified Revenue OS Store (scoped to activeWorkspace)
  stages: StageDefinition[]
  plans: PlanDefinition[]
  defaultPlan: PlanDefinition
  leads: Lead[]
  reps: Rep[]
  callLogs: CallLog[]
  todayBadgeCount: number

  // Store Helpers & Mutations
  getStage: (stageId: StageId) => StageDefinition
  getPlan: (planId: CampusPlanId) => PlanDefinition
  addLead: (input: NewLeadInput) => Lead
  updateLead: (leadId: string, patch: Partial<Omit<Lead, 'id' | 'workspaceId'>>) => void
  updateLeadStage: (leadId: string, stage: StageId) => void
  deleteLead: (leadId: string) => void
  meetings: Appointment[]
  addMeeting: (title: string, start: string, link: string) => void
  addCallLog: (input: NewCallLogInput) => CallLog
  deleteCallLog: (callLogId: string) => void

  // Attendance
  attendance: AttendanceRecord[]
  associateSignedInToday: boolean
  signInAssociateToday: (timeIst?: string) => void
  updateAttendanceStatus: (repId: string, status: AttendanceStatus) => void

  // Toast
  toast: ToastMessage | null
  showToast: (toast: Omit<ToastMessage, 'id'>) => void
  dismissToast: () => void

  // UX Onboarding, Returning User & Persisted Filters
  dailyTarget: number
  setDailyTarget: (target: number) => void
  tourOpen: boolean
  setTourOpen: (open: boolean) => void
  completeTour: () => void
  checklistState: ChecklistState
  markChecklistStep: (step: keyof ChecklistState) => void
  checklistDismissed: boolean
  setChecklistDismissed: (dismissed: boolean) => void
  lastVisitWindow: 7 | 30
  setLastVisitWindow: (days: 7 | 30) => void
  lastVisitSeen: boolean
  markLastVisitSeen: () => void
  getPageFilter: (page: string, key: string, fallback: string) => string
  setPageFilter: (page: string, key: string, value: string, workspace?: WorkspaceId) => void
  resetPageFilters: (page: string) => void
}

const AppContext = createContext<AppContextValue | undefined>(undefined)

const TODAY_ISO = '2026-12-26'

export function AppProvider({ children }: { children: React.ReactNode }) {
  const theme: ThemeMode = 'dark'
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [role, setRole] = useState<UserRole>('Admin')
  const [workspaceId, setWorkspaceId] = useState<WorkspaceId>(() =>
    sessionStorage.getItem('revenue-session') === 'hackmywebsite-io' ? 'hackmywebsite-io' : 'aivi-campus-os'
  )
  const preferenceKey = 'revenue-nav-' + workspaceId + '-' + role
  const [navPreferences, setNavPreferences] = useState<Record<string, string>>({})
  const preference = navPreferences[preferenceKey] ?? localStorage.getItem(preferenceKey)
  const navigation = preference === 'top' ? 'top' : 'left'
  const sidebarCollapsed = preference === 'collapsed'
  const saveNavigation = (value: 'left' | 'top' | 'collapsed') => {
    setNavPreferences(prev => ({ ...prev, [preferenceKey]: value }))
    localStorage.setItem(preferenceKey, value)
  }
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS)
  const [commandOpen, setCommandOpen] = useState(false)
  const [addCollegeOpen, setAddCollegeOpen] = useState(false)
  const [signedOut, setSignedOut] = useState(() =>
    !WORKSPACES.some(w => w.id === sessionStorage.getItem('revenue-session'))
  )
  useEffect(() => {
    if (signedOut) {
      sessionStorage.removeItem('revenue-session')
    } else {
      sessionStorage.setItem('revenue-session', workspaceId)
    }
  }, [signedOut, workspaceId])
  const [toast, setToast] = useState<ToastMessage | null>(null)

  const [dailyTarget, setDailyTargetState] = useState<number>(() => {
    const saved = Number(window.localStorage.getItem('revenue-os-daily-target'))
    return Number.isFinite(saved) && saved >= 10 ? saved : 45
  })
  const setDailyTarget = (target: number) => {
    const clamped = Math.max(10, Math.min(200, Math.round(target)))
    setDailyTargetState(clamped)
    window.localStorage.setItem('revenue-os-daily-target', String(clamped))
  }

  const [tourOpen, setTourOpen] = useState(false)
  const completeTour = () => {
    setTourOpen(false)
    window.localStorage.setItem('revenue-os-tour-done', 'true')
  }

  const [checklistState, setChecklistState] = useState<ChecklistState>(() => {
    try {
      const raw = window.localStorage.getItem('revenue-os-checklist')
      if (raw) return JSON.parse(raw) as ChecklistState
    } catch {
      // ignore malformed storage
    }
    return {
      signedIn: false,
      madeCall: false,
      loggedCall: false,
      movedStage: false,
    }
  })
  const markChecklistStep = (step: keyof ChecklistState) => {
    setChecklistState((prev) => {
      if (prev[step]) return prev
      const next = { ...prev, [step]: true }
      window.localStorage.setItem('revenue-os-checklist', JSON.stringify(next))
      return next
    })
  }
  const [checklistDismissed, setChecklistDismissedState] = useState<boolean>(() => {
    return window.localStorage.getItem('revenue-os-checklist-dismissed') === 'true'
  })
  const setChecklistDismissed = (dismissed: boolean) => {
    setChecklistDismissedState(dismissed)
    window.localStorage.setItem('revenue-os-checklist-dismissed', String(dismissed))
  }

  const [lastVisitWindow, setLastVisitWindow] = useState<7 | 30>(7)
  const [lastVisitSeen, setLastVisitSeen] = useState<boolean>(() => {
    return window.localStorage.getItem('revenue-os-last-visit-seen') === 'true'
  })
  const markLastVisitSeen = () => {
    setLastVisitSeen(true)
    window.localStorage.setItem('revenue-os-last-visit-seen', 'true')
  }

  const [pageFilters, setPageFilters] = useState<
    Record<string, Record<string, string>>
  >(() => {
    try {
      const raw = window.localStorage.getItem('revenue-os-filters')
      if (raw) return JSON.parse(raw) as Record<string, Record<string, string>>
    } catch {
      // ignore
    }
    return {}
  })
  const getPageFilter = (page: string, key: string, fallback: string) => {
    const scopedKey = `${workspaceId}:${page}`
    return pageFilters[scopedKey]?.[key] ?? fallback
  }
  const setPageFilter = (page: string, key: string, value: string, workspace = workspaceId) => {
    const scopedKey = `${workspace}:${page}`
    setPageFilters((prev) => {
      const next = {
        ...prev,
        [scopedKey]: {
          ...(prev[scopedKey] ?? {}),
          [key]: value,
        },
      }
      window.localStorage.setItem('revenue-os-filters', JSON.stringify(next))
      return next
    })
  }
  const resetPageFilters = (page: string) => {
    const scopedKey = `${workspaceId}:${page}`
    setPageFilters((prev) => {
      const next = { ...prev }
      delete next[scopedKey]
      window.localStorage.setItem('revenue-os-filters', JSON.stringify(next))
      return next
    })
  }

  // Single unified store partitioned strictly by workspaceId
  const [leadsByWorkspace, setLeadsByWorkspace] = useState<Record<WorkspaceId, Lead[]>>({
    'aivi-campus-os': INITIAL_WORKSPACE_DATA['aivi-campus-os'].leads,
    'hackmywebsite-io': INITIAL_WORKSPACE_DATA['hackmywebsite-io'].leads,
  })

  const [repsByWorkspace] = useState<Record<WorkspaceId, Rep[]>>({
    'aivi-campus-os': INITIAL_WORKSPACE_DATA['aivi-campus-os'].reps,
    'hackmywebsite-io': INITIAL_WORKSPACE_DATA['hackmywebsite-io'].reps,
  })

  const [callLogsByWorkspace, setCallLogsByWorkspace] = useState<
    Record<WorkspaceId, CallLog[]>
  >({
    'aivi-campus-os': INITIAL_WORKSPACE_DATA['aivi-campus-os'].callLogs,
    'hackmywebsite-io': INITIAL_WORKSPACE_DATA['hackmywebsite-io'].callLogs,
  })

  const buildInitialAttendance = (wsId: WorkspaceId): AttendanceRecord[] =>
    INITIAL_WORKSPACE_DATA[wsId].reps.map((r, idx) => {
      const statuses: AttendanceStatus[] = [
        'Present',
        'Present',
        'Late',
        'Absent',
        'Signed out',
      ]
      const status = statuses[idx % statuses.length]
      return {
        repId: r.id,
        repName: r.name,
        role: r.role,
        territory: r.territory,
        status,
        signInTimeIst:
          status === 'Absent'
            ? null
            : status === 'Late'
              ? '10:48 IST'
              : '09:42 IST',
        signOutTimeIst: status === 'Signed out' ? '15:15 IST' : null,
      }
    })

  const [attendanceByWorkspace, setAttendanceByWorkspace] = useState<
    Record<WorkspaceId, AttendanceRecord[]>
  >({
    'aivi-campus-os': buildInitialAttendance('aivi-campus-os'),
    'hackmywebsite-io': buildInitialAttendance('hackmywebsite-io'),
  })

  const [associateSignedInByWorkspace, setAssociateSignedInByWorkspace] = useState<
    Record<WorkspaceId, boolean>
  >({
    'aivi-campus-os': false,
    'hackmywebsite-io': false,
  })

  useEffect(() => {
    if (signedOut) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [signedOut])

  const activeWorkspace = useMemo(
    () => WORKSPACES.find((w) => w.id === workspaceId) ?? WORKSPACES[0],
    [workspaceId]
  )

  const leads = leadsByWorkspace[workspaceId]
  const reps = repsByWorkspace[workspaceId]
  const callLogs = callLogsByWorkspace[workspaceId]
  const attendance = attendanceByWorkspace[workspaceId]
  const associateSignedInToday = associateSignedInByWorkspace[workspaceId]
  const plans = activeWorkspace.plans
  const defaultPlan = useMemo(
    () => plans.find((p) => p.isDefault) ?? plans[0],
    [plans]
  )

  const todayBadgeCount = useMemo(
    () =>
      leads.filter(
        (lead) => lead.stage !== 0 && lead.nextCallback <= TODAY_ISO
      ).length,
    [leads]
  )

  const workspaceNotifications = useMemo(
    () => notifications.filter((n) => n.workspaceId === workspaceId),
    [notifications, workspaceId]
  )

  const unreadCount = useMemo(
    () => workspaceNotifications.filter((n) => n.unread).length,
    [workspaceNotifications]
  )

  const markAllNotificationsRead = () => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.workspaceId === workspaceId ? { ...item, unread: false } : item
      )
    )
  }

  const stages = useMemo(() => workspaceId === 'aivi-campus-os' ? STAGES :
    STAGES.map(stage=>({
      ...stage,
      label:stage.label.replace('MOU','MSA'),
      shortLabel:stage.shortLabel.replace('MOU','MSA'),
    })), [workspaceId])

  const getStage = (stageId: StageId): StageDefinition =>
    stages.find((s) => s.id === stageId) ?? stages[0]

  const getPlan = (planId: CampusPlanId): PlanDefinition =>
    plans.find((p) => p.id === planId) ?? defaultPlan

  const addLead = (input: NewLeadInput): Lead => {
    const id = `${workspaceId === 'aivi-campus-os' ? 'ac' : 'hw'}_lead_${Date.now()}`
    const newLead: Lead = {
      id,
      workspaceId,
      college: input.college,
      city: input.city,
      state: input.state,
      tier: input.tier,
      type: input.type,
      contacts: [
        {
          id: `${id}_c1`,
          name: input.contactName,
          role: input.contactRole,
          email: input.contactEmail,
          maskedPhone: input.maskedPhone,
          isPrimary: true,
        },
      ],
      maskedPhone: input.maskedPhone,
      plan: input.plan ?? defaultPlan.id,
      partner: input.partner,
      stage: input.stage ?? 1,
      rep: input.rep,
      nextCallback: input.nextCallback,
    }

    setLeadsByWorkspace((prev) => ({
      ...prev,
      [workspaceId]: [newLead, ...prev[workspaceId]],
    }))

    return newLead
  }

  const updateLead = (
    leadId: string,
    patch: Partial<Omit<Lead, 'id' | 'workspaceId'>>
  ) => {
    setLeadsByWorkspace((prev) => ({
      ...prev,
      [workspaceId]: prev[workspaceId].map((lead) =>
        lead.id === leadId ? { ...lead, ...patch } : lead
      ),
    }))
  }

  const updateLeadStage = (leadId: string, stage: StageId) => {
    updateLead(leadId, { stage })
    markChecklistStep('movedStage')
  }

  const deleteLead = (leadId: string) => {
    setLeadsByWorkspace((prev) => ({
      ...prev,
      [workspaceId]: prev[workspaceId].filter((lead) => lead.id !== leadId),
    }))
    setCallLogsByWorkspace((prev) => ({
      ...prev,
      [workspaceId]: prev[workspaceId].filter((log) => log.leadId !== leadId),
    }))
  }

  const addCallLog = (input: NewCallLogInput): CallLog => {
    const newLog: CallLog = {
      id: `${workspaceId === 'aivi-campus-os' ? 'ac' : 'hw'}_call_${Date.now()}`,
      workspaceId,
      ...input,
    }
    setCallLogsByWorkspace((prev) => ({
      ...prev,
      [workspaceId]: [newLog, ...prev[workspaceId]],
    }))
    markChecklistStep('loggedCall')
    return newLog
  }

  const deleteCallLog = (callLogId: string) => {
    setCallLogsByWorkspace((prev) => ({
      ...prev,
      [workspaceId]: prev[workspaceId].filter((log) => log.id !== callLogId),
    }))
  }

  const signInAssociateToday = (timeIst = '10:15 IST') => {
    const isLate = timeIst > '10:30 IST'
    const nextStatus: AttendanceStatus = isLate ? 'Late' : 'Present'
    const targetRep = reps.find((r) => r.role === 'Associate') ?? reps[0]
    if (targetRep) {
      setAttendanceByWorkspace((prev) => ({
        ...prev,
        [workspaceId]: prev[workspaceId].map((rec) =>
          rec.repId === targetRep.id
            ? {
                ...rec,
                status: nextStatus,
                signInTimeIst: timeIst,
                signOutTimeIst: null,
              }
            : rec
        ),
      }))
    }
    setAssociateSignedInByWorkspace((prev) => ({
      ...prev,
      [workspaceId]: true,
    }))
    markChecklistStep('signedIn')
    showToast({
      title: `Signed in (${nextStatus})`,
      description: `Checked in at ${timeIst}.`,
    })
  }

  const updateAttendanceStatus = (repId: string, status: AttendanceStatus) => {
    setAttendanceByWorkspace((prev) => ({
      ...prev,
      [workspaceId]: prev[workspaceId].map((rec) =>
        rec.repId === repId
          ? {
              ...rec,
              status,
              signOutTimeIst:
                status === 'Signed out' ? '15:40 IST' : rec.signOutTimeIst,
            }
          : rec
      ),
    }))
  }

  const showToast = (next: Omit<ToastMessage, 'id'>) => {
    const id = `toast_${Date.now()}`
    setToast({ id, ...next })
  }

  const dismissToast = () => setToast(null)

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current))
    }, 6000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const retryLoad = () => {
    setError(null)
    setIsLoading(true)
    window.setTimeout(() => {
      setIsLoading(false)
    }, 250)
  }

  const value: AppContextValue = {
    theme,
    role,
    setRole,
    workspaceId,
    setWorkspaceId,
    activeWorkspace,
    workspaceLabels: activeWorkspace.labels,
    sidebarCollapsed,
    navigation,
    setNavigation: saveNavigation,
    toggleSidebar: () => saveNavigation(sidebarCollapsed ? 'left' : 'collapsed'),
    mobileMenuOpen,
    setMobileMenuOpen,
    isLoading,
    error,
    retryLoad,
    commandOpen,
    setCommandOpen,
    addCollegeOpen,
    setAddCollegeOpen,
    signedOut,
    setSignedOut,
    notifications: workspaceNotifications,
    unreadCount,
    markAllNotificationsRead,
    stages,
    plans,
    defaultPlan,
    leads,
    reps,
    callLogs,
    todayBadgeCount,
    getStage,
    getPlan,
    addLead,
    updateLead,
    updateLeadStage,
    deleteLead,
    meetings: appointments.filter(item => item.workspaceId === workspaceId),
    addMeeting: (title, start, link) => setAppointments(prev => [
      ...prev, { id: crypto.randomUUID(), workspaceId, title, start, link }
    ]),
    addCallLog,
    deleteCallLog,
    attendance,
    associateSignedInToday,
    signInAssociateToday,
    updateAttendanceStatus,
    toast,
    showToast,
    dismissToast,
    dailyTarget,
    setDailyTarget,
    tourOpen,
    setTourOpen,
    completeTour,
    checklistState,
    markChecklistStep,
    checklistDismissed,
    setChecklistDismissed,
    lastVisitWindow,
    setLastVisitWindow,
    lastVisitSeen,
    markLastVisitSeen,
    getPageFilter,
    setPageFilter,
    resetPageFilters,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return ctx
}
