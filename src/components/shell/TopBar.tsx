import { Bell, ChevronRight, Menu, Plus, Search } from 'lucide-react'
import { motion } from 'motion/react'
import { useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useApp } from '@/context/AppContext'
import { PAGE_TITLES } from '@/data/mockData'
import { calmTransition } from '@/lib/motion'
import { cn } from '@/lib/utils'

export function TopBar() {
  const { pathname } = useLocation()
  const {
    activeWorkspace,
    workspaceLabels,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    setCommandOpen,
    setAddCollegeOpen,
    setMobileMenuOpen,
  } = useApp()

  const pageTitle =
    pathname === '/deals-mou'
      ? workspaceLabels.dealsLabel
      : (PAGE_TITLES[pathname] ?? 'Revenue OS')

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={calmTransition(0.38)}
      className="flex h-14 shrink-0 items-center justify-between gap-3 bg-transparent px-4 sm:px-6"
    >
      {/* Breadcrumb */}
      <div className="flex min-w-0 items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Open navigation menu"
          onClick={() => setMobileMenuOpen(true)}
          className="md:hidden shrink-0"
        >
          <Menu size={18} strokeWidth={1.5} />
        </Button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[14px]">
          <span className="hidden sm:inline truncate font-medium text-muted-foreground">
            {activeWorkspace.name}
          </span>
          <ChevronRight
            size={15}
            strokeWidth={1.5}
            className="hidden sm:inline shrink-0 text-muted-foreground"
          />
          <span className="truncate font-semibold text-foreground">{pageTitle}</span>
        </nav>
      </div>

      {/* Transparent Controls */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          aria-label="Search pages and leads"
          className="flex h-9 items-center justify-between gap-2 rounded-full border border-border/70 bg-transparent px-3 sm:w-56 text-[13px] font-medium text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:rounded-[10px] cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Search size={18} strokeWidth={1.5} />
            <span className="hidden sm:inline">Search...</span>
          </span>
          <kbd className="hidden sm:inline rounded-[6px] border border-border/70 bg-transparent px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            ⌘K
          </kbd>
        </button>

        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              className="relative border border-border/70 bg-transparent hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
            >
              <Bell size={18} strokeWidth={1.5} />
              {unreadCount > 0 && (
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-pink-500" />
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-0">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <p className="text-[14px] font-semibold text-foreground">Notifications</p>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-[12px] font-medium text-primary hover:underline cursor-pointer"
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-72 divide-y divide-border overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="p-4 text-center text-[13px] text-muted-foreground">
                  No notifications for this workspace.
                </p>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      'flex flex-col gap-1 px-4 py-3 text-[13px]',
                      item.unread && 'bg-secondary/50'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-foreground">{item.title}</p>
                      <span className="shrink-0 text-[12px] text-muted-foreground">
                        {item.timeAgo}
                      </span>
                    </div>
                    <p className="text-[12px] text-muted-foreground">{item.description}</p>
                  </div>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>

        <Button onClick={() => setAddCollegeOpen(true)} className="px-2.5 sm:px-3.5">
          <Plus size={18} strokeWidth={1.75} />
          <span className="hidden sm:inline">{workspaceLabels.addEntityLabel}</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>
    </motion.header>
  )
}
