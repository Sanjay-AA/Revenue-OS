import {
  BarChart3,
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
import { CALM_DURATION, calmTransition } from '@/lib/motion'
import { cn } from '@/lib/utils'
import type { NavItemConfig, NavSection, UserRole } from '@/types/app'

const NAV_ICONS: Record<string, LucideIcon> = {
  today: Sun,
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
    sidebarCollapsed,
    toggleSidebar,
    mobileMenuOpen,
    setMobileMenuOpen,
    todayBadgeCount,
    setSignedOut,
  } = useApp()

  const navigate = useNavigate()

  const visibleItems = NAV_ITEMS.filter(
    (item) => !(item.adminOnly && role !== 'Admin')
  )

  const handleRoleSwitch = (nextRole: UserRole) => {
    setRole(nextRole)
    navigate(nextRole === 'Admin' ? '/dashboard' : '/today')
  }

  const renderNavItem = (item: NavItemConfig) => {
    const Icon = NAV_ICONS[item.id] ?? Sparkles
    const badge = item.id === 'today' ? todayBadgeCount : undefined
    const label = item.id === 'deals-mou' ? workspaceLabels.dealsLabel : item.label

    const link = (
      <NavLink
        key={item.id}
        to={item.path}
        onClick={() => setMobileMenuOpen(false)}
        className={({ isActive }) =>
          cn(
            'group relative flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[14px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            sidebarCollapsed && 'justify-center px-0',
            isActive
              ? 'text-primary'
              : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground'
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive && (
              <motion.span
                layoutId="sidebar-active-pill"
                transition={calmTransition(CALM_DURATION.base)}
                className="absolute inset-0 rounded-[10px] border border-white/90 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.06)] dark:border-primary/25 dark:bg-secondary dark:shadow-none"
              />
            )}
            <motion.span
              whileHover={{ scale: 1.2, y: -1.5 }}
              whileTap={{ scale: 0.94 }}
              animate={isActive ? { scale: 1.12 } : { scale: 1 }}
              transition={calmTransition(CALM_DURATION.fast)}
              className="relative z-10 flex shrink-0 items-center justify-center"
            >
              <Icon
                size={18}
                strokeWidth={1.5}
                className={cn(
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground group-hover:text-foreground'
                )}
              />
            </motion.span>
            {!sidebarCollapsed && (
              <span className="relative z-10 flex-1 truncate">{label}</span>
            )}
            {!sidebarCollapsed && badge !== undefined && badge > 0 && (
              <span
                className={cn(
                  'relative z-10 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[12px] font-semibold tabular-nums',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {badge}
              </span>
            )}
            {sidebarCollapsed && badge !== undefined && badge > 0 && (
              <span className="relative z-10 absolute right-2 top-1.5 h-1.5 w-1.5 rounded-full bg-pink-500" />
            )}
          </>
        )}
      </NavLink>
    )

    if (sidebarCollapsed) {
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
      <motion.aside
        initial={{ x: -36, opacity: 0, scale: 0.96 }}
        animate={{ x: 0, opacity: 1, scale: 1, width: sidebarCollapsed ? 68 : 232 }}
        transition={calmTransition(0.42)}
        className="relative hidden md:flex h-full md:my-3 md:ml-3 md:h-[calc(100%-24px)] md:rounded-[22px] shrink-0 flex-col border border-white/80 bg-white/75 backdrop-blur-md shadow-[0_8px_30px_rgba(15,23,42,0.05)] dark:my-0 dark:ml-0 dark:h-full dark:rounded-none dark:border-y-0 dark:border-l-0 dark:border-r dark:border-border dark:bg-card/85 dark:shadow-none select-none"
      >
        {/* Top: Brand Text + Collapse */}
        <div
          className={cn(
            'flex h-14 items-center border-b border-border px-3',
            sidebarCollapsed ? 'justify-center px-2' : 'justify-between'
          )}
        >
          <div className="flex items-center overflow-hidden px-1">
            {sidebarCollapsed ? (
              <span className="brand-gradient-text text-[15px] font-bold tracking-tight">
                OS
              </span>
            ) : (
              <span className="truncate text-[17px] font-bold tracking-tight text-foreground">
                Revenue <span className="brand-gradient-text">OS</span>
              </span>
            )}
          </div>

          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Collapse sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-[10px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <PanelLeftClose size={18} strokeWidth={1.5} />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="flex justify-center pt-2.5">
            <Tooltip delayDuration={100}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={toggleSidebar}
                  aria-label="Expand sidebar"
                  className="flex h-8 w-8 items-center justify-center rounded-[10px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                >
                  <PanelLeftOpen size={18} strokeWidth={1.5} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Expand sidebar</TooltipContent>
            </Tooltip>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 space-y-4 overflow-y-auto px-2.5 py-3">
          {SECTION_ORDER.map((section) => {
            const sectionItems = visibleItems.filter((item) => item.section === section)
            if (sectionItems.length === 0) return null

            return (
              <div key={section} className="space-y-0.5">
                {!sidebarCollapsed ? (
                  <p className="px-2.5 pb-1 text-[12px] font-medium text-muted-foreground">
                    {SECTION_LABELS[section]}
                  </p>
                ) : (
                  <div className="mx-2 my-2 h-px bg-border" />
                )}
                <div className="space-y-0.5">{sectionItems.map(renderNavItem)}</div>
              </div>
            )
          })}
        </nav>

        {/* Bottom Navigation + Profile */}
        <div className="border-t border-border p-2.5 space-y-1.5">
          <div className="space-y-0.5">{bottomItems.map(renderNavItem)}</div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  'flex w-full items-center gap-2.5 rounded-[10px] p-1.5 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
                  sidebarCollapsed && 'justify-center px-0'
                )}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-[12px] font-semibold text-primary">
                  {MOCK_USER.initials}
                </div>
                {!sidebarCollapsed && (
                  <>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-foreground">
                        {MOCK_USER.name}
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
                  <p className="text-[13px] font-semibold text-foreground">{MOCK_USER.name}</p>
                  <p className="text-[12px] text-muted-foreground">{MOCK_USER.email}</p>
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
                className="text-red-600 focus:bg-red-50 focus:text-red-600"
              >
                <LogOut size={16} strokeWidth={1.5} />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </motion.aside>

      {/* Mobile Slide-Over Sidebar */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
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
                  Revenue <span className="brand-gradient-text">OS</span>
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
                      <div className="space-y-0.5">{sectionItems.map(renderNavItem)}</div>
                    </div>
                  )
                })}
              </nav>
              <div className="border-t border-border p-3 space-y-2">
                <div className="space-y-0.5">{bottomItems.map(renderNavItem)}</div>
                <div className="flex items-center justify-between gap-2 rounded-[10px] bg-muted p-2">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-foreground">{MOCK_USER.name}</p>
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
                      className="rounded-[8px] border border-border bg-card px-2 py-1 text-[11px] font-medium text-red-600"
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
