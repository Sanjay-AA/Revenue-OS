import {
  BarChart3, Phone, CalendarDays,
  BookOpen,
  CalendarCheck,
  Check,
  ChevronDown,
  FileSignature,
  Kanban,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Presentation,
  Settings,
  Shield,
  Sparkles,
  Sun,
  UserCheck,
  Users,
  UsersRound,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useApp } from '@/context/AppContext'
import { MOCK_USER, NAV_ITEMS } from '@/data/mockData'
import { CALM_DURATION, calmTransition, liquidSnapSpring } from '@/lib/motion'
import { cn } from '@/lib/utils'
import type { NavItemConfig, NavSection, UserRole } from '@/types/app'

const NAV_ICONS: Record<string, LucideIcon> = {
  today: Sun,
  calls: Phone,
  meetings: CalendarDays,
  pipeline: Kanban,
  leads: Users,
  demos: Presentation,
  'deals-mou': FileSignature,
  dashboard: BarChart3,
  attendance: CalendarCheck,
  team: UsersRound,
  playbook: BookOpen,
  settings: Settings,
}

const SECTION_ORDER: NavSection[] = ['INSIGHTS', 'WORK', 'MANAGE']

const SECTION_LABELS: Record<NavSection, string> = {
  WORK: 'Work',
  INSIGHTS: 'Insights',
  MANAGE: 'Manage',
  BOTTOM: 'System',
}

export function Sidebar() {
  const {
    role,
    setRole,
    workspaceLabels,
    navigation,
    sidebarCollapsed,
    reps,
    toggleSidebar,
    mobileMenuOpen,
    setMobileMenuOpen,
    todayBadgeCount,
    setSignedOut,
  } = useApp()

  const user = reps.find(rep=>rep.role===role) ?? MOCK_USER
  const navigate = useNavigate()

  const visibleItems = NAV_ITEMS.filter(
    (item) => !(item.adminOnly && role !== 'Admin')
  )

  const handleRoleSwitch = (nextRole: UserRole) => {
    setRole(nextRole)
    navigate(nextRole === 'Admin' ? '/dashboard' : '/today')
  }

  const renderNavItem = (item: NavItemConfig, mobile = false) => {
    const compact = sidebarCollapsed && !mobile
    const Icon = NAV_ICONS[item.id] ?? Sparkles
    const badge = item.id === 'today' ? todayBadgeCount : undefined
    const label = item.id === 'dashboard' ? 'Overview' : item.id === 'leads' ? workspaceLabels.entityPlural : item.id === 'deals-mou' ? workspaceLabels.dealsLabel : item.label

    const link = (
      <NavLink
        key={item.id}
        to={item.path}
        aria-label={label}
        onClick={() => setMobileMenuOpen(false)}
        className="side-link"
      >
        {({ isActive }) => (
          <>
            {isActive && <motion.span
              layoutId={mobile ? 'drawer-active' : 'sidebar-active'}
              transition={liquidSnapSpring}
              className="side-highlight"
            />}
            <Icon size={18} strokeWidth={1.65} className="relative shrink-0"/>
            <span className="side-label">{label}</span>
            {!!badge && <span className="side-count">{badge}</span>}
          </>
        )}
      </NavLink>
    )

    if (compact) {
      return (
        <Tooltip key={item.id} delayDuration={100}>
          <TooltipTrigger asChild>{link}</TooltipTrigger>
          <TooltipContent side="right">
            <span>{label}</span>
            {badge !== undefined && badge > 0 ? ` (${badge})` : ''}
          </TooltipContent>
        </Tooltip>
      )
    }

    return link
  }

  const bottomItems = visibleItems.filter((item) => item.section === 'BOTTOM')

  return (
    <>
      {navigation === 'left' && <aside
        className="crm-sidebar"
        data-collapsed={sidebarCollapsed}
        aria-label="Workspace sidebar"
      >
        <div className="side-heading">
          <button type="button" onClick={()=>setSignedOut(true)} className="side-name" aria-label="Choose workspace">
            <img src="/favicon.svg" width="26" height="26" alt="" className="inline-block align-middle shrink-0"/> Revenue <span className="text-primary">OS</span>
          </button>
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!sidebarCollapsed}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={18}/> : <PanelLeftClose size={18}/>}
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Main" className="min-h-0 flex-1 space-y-3 overflow-y-auto px-2.5 py-3">
          {SECTION_ORDER.map((section) => {
            const sectionItems = visibleItems.filter((item) => item.section === section)
            if (sectionItems.length === 0) return null

            return (
              <div key={section} className="space-y-0.5">
                <p className="side-section">{SECTION_LABELS[section]}</p>
                <div className="space-y-0.5">{sectionItems.map(item=>renderNavItem(item))}</div>
              </div>
            )
          })}
        </nav>

        {/* Bottom Navigation + Profile */}
        <div className="border-t border-border p-2.5 space-y-1.5">
          <div className="space-y-0.5">{bottomItems.map(item=>renderNavItem(item))}</div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Profile and role"
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-[10px] p-1.5 text-left transition-colors hover:bg-muted yellow:rounded-2xl yellow:border yellow:border-black/[0.08] yellow:bg-white/60 yellow:p-2 yellow:hover:bg-white/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                  sidebarCollapsed && 'justify-center px-0'
                )}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-[12px] font-semibold text-primary">
                  {user.initials}
                </div>
                {!sidebarCollapsed && (
                  <>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-foreground">
                        {user.name}
                      </p>
                      <p className="truncate text-[12px] text-muted-foreground">{role}</p>
                    </div>
                    <ChevronDown size={16} strokeWidth={1.5} className="shrink-0 text-muted-foreground" />
                  </>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="top" className="w-56">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-0.5">
                  <p className="text-[13px] font-semibold text-foreground">{user.name}</p>
                  <p className="text-[12px] text-muted-foreground">{user.email}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Role</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => handleRoleSwitch('Admin')}
                className="flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <Shield size={16} strokeWidth={1.5} className="text-primary" />
                  Admin
                </span>
                {role === 'Admin' && <Check size={16} strokeWidth={1.5} className="text-primary" />}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleRoleSwitch('Associate')}
                className="flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <UserCheck size={16} strokeWidth={1.5} className="text-primary" />
                  Associate
                </span>
                {role === 'Associate' && <Check size={16} strokeWidth={1.5} className="text-primary" />}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setSignedOut(true)}
                className="text-red-700 dark:text-rose-300 focus:bg-red-50 focus:text-red-700 dark:focus:bg-rose-400/15 dark:focus:text-rose-200"
              >
                <LogOut size={16} strokeWidth={1.5} />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>}

      {/* Mobile Slide-Over Sidebar */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={calmTransition(0.2)}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={calmTransition(CALM_DURATION.base)}
              className="relative z-10 flex h-full w-64 flex-col border-r border-border bg-card shadow-2xl"
            >
              <div className="flex h-14 items-center justify-between border-b border-border px-4">
                <p className="text-[17px] font-bold text-foreground">
                  <img src="/favicon.svg" width="26" height="26" alt="" className="inline-block align-middle shrink-0"/> Revenue <span className="brand-gradient-text">OS</span>
                </p>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-[10px] p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>
              <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-3">
                {SECTION_ORDER.map((section) => {
                  const sectionItems = visibleItems.filter((item) => item.section === section)
                  if (sectionItems.length === 0) return null
                  return (
                    <div key={section} className="space-y-0.5">
                      <p className="px-2.5 pb-1 text-[12px] font-medium text-muted-foreground">
                        {SECTION_LABELS[section]}
                      </p>
                      <div className="space-y-0.5">{sectionItems.map(item=>renderNavItem(item,true))}</div>
                    </div>
                  )
                })}
              </nav>
              <div className="border-t border-border p-3 space-y-2">
                <div className="space-y-0.5">{bottomItems.map(item=>renderNavItem(item,true))}</div>
                <div className="flex items-center justify-between gap-2 rounded-[10px] bg-muted p-2">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-foreground">{user.name}</p>
                    <p className="text-[12px] text-muted-foreground">{role}</p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        handleRoleSwitch(role === 'Admin' ? 'Associate' : 'Admin')
                        setMobileMenuOpen(false)
                      }}
                      className="rounded-[8px] border border-border bg-card px-2 py-1 text-[11px] font-medium text-foreground"
                    >
                      Switch
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false)
                        setSignedOut(true)
                      }}
                      className="rounded-[8px] border border-border bg-card px-2 py-1 text-[11px] font-medium text-red-700 dark:text-rose-300"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
