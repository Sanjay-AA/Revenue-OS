import { Bell, ChevronsUpDown, Menu, Plus, Search } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect,useRef } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useApp } from '@/context/AppContext'
import { NAV_ITEMS } from '@/data/mockData'
import { calmTransition } from '@/lib/motion'
import { cn } from '@/lib/utils'

export function TopBar() {
  const {
    navigation,
    role,
    activeWorkspace,
    workspaceLabels,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    setCommandOpen,
    setAddCollegeOpen,
    setMobileMenuOpen,
    setSignedOut,
  } = useApp()

  const nav=useRef<HTMLElement>(null)
  const {pathname}=useLocation()
  useEffect(()=>{
    nav.current?.querySelector('[aria-current]')?.scrollIntoView({block:'nearest',inline:'nearest'})
  },[pathname,navigation])
  const order = ['dashboard','pipeline','leads','today','calls','meetings','attendance','demos','deals-mou','team','playbook','settings']
  const links = NAV_ITEMS.filter(item => !item.adminOnly || role === 'Admin')
    .sort((a,b) => order.indexOf(a.id) - order.indexOf(b.id))

  const title = (item: typeof links[number]) =>
    item.id === 'dashboard' ? 'Overview' : item.id === 'leads' ? workspaceLabels.entityPlural :
    item.id === 'deals-mou' ? workspaceLabels.dealsLabel : item.label
  const current = links.find(item=>item.path===pathname)
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={calmTransition(0.38)}
      className="crm-header" data-layout={navigation}
    >
      <div className="flex items-center justify-between gap-2 px-1 pb-2">
        <div className="flex min-w-0 items-center gap-3">
          <Button className="nav-menu" variant="secondary" size="icon" aria-label="Open navigation menu" onClick={() => setMobileMenuOpen(true)}>
            <Menu />
          </Button>
          <button type="button" aria-label="Switch workspace" title="Switch workspace" onClick={()=>setSignedOut(true)} className="min-w-0 text-left cursor-pointer">
            {navigation==='left' && <span className="side-crumb">
              <span className="truncate">{activeWorkspace.name}</span><ChevronsUpDown size={14}/>
              <span aria-hidden="true">›</span><strong>{current && title(current)}</strong>
            </span>}
            <p className="text-base font-bold tracking-tight whitespace-nowrap"><img src="/favicon.svg" width="26" height="26" alt="" className="inline-block align-middle shrink-0"/> Revenue<span className="text-primary">OS</span><ChevronsUpDown className="ml-1 inline text-muted-foreground" size={14}/></p>
            <p className="hidden truncate text-xs text-muted-foreground sm:block">{activeWorkspace.name} · {role}</p>
          </button>
        </div>
      {/* Transparent Controls */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setCommandOpen(true)}
          aria-label="Search pages and leads"
          className="flex h-9 items-center justify-between gap-2 rounded-full border border-border/70 bg-transparent px-3 sm:w-56 text-[13px] font-medium text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:rounded-full dark:border-border dark:bg-white/[0.07] yellow:rounded-full yellow:border-black/[0.08] yellow:bg-white/85 yellow:shadow-2xs gradient:rounded-full gradient:border-black/[0.05] gradient:bg-white gradient:shadow-2xs cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Search size={18} strokeWidth={1.5} />
            <span className="hidden sm:inline">Search...</span>
          </span>
          <kbd className="hidden sm:inline rounded-[6px] border border-border/70 bg-transparent px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground yellow:rounded-full yellow:border-black/[0.08] yellow:bg-[#F5F2EB] yellow:text-[#52525B]">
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
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />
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

        <Button
          onClick={() => setAddCollegeOpen(true)}
          className="px-2.5 sm:px-3.5 yellow:rounded-full yellow:bg-[#18181B] yellow:text-white yellow:hover:bg-[#27272A] gradient:rounded-full gradient:bg-[#111113] gradient:text-white gradient:hover:bg-[#27272A]"
        >
          <Plus size={18} strokeWidth={1.75} />
          <span className="hidden sm:inline">{workspaceLabels.addEntityLabel}</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>
      </div>
      {navigation==='top' && <nav ref={nav} aria-label="Main" className="crm-nav">
        {links.map(item => (
          <NavLink key={item.id} to={item.path}>
            {title(item)}
          </NavLink>
        ))}
      </nav>}
    </motion.header>
  )
}
