import { ArrowRight, GraduationCap, ShieldCheck, Eye, EyeOff, Lock, Mail, RotateCcw, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import React, { useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useOutlet } from 'react-router-dom'
import { AssociateSignInModal } from '@/components/attendance/AssociateSignInModal'
import { AddCollegeDialog } from '@/components/shell/AddCollegeDialog'
import { CommandSearchDialog } from '@/components/shell/CommandSearchDialog'
import type { WorkspaceId } from '@/types/app'
import { GlassRibbon } from './GlassRibbon'
import { WORKSPACES } from '@/data/mockData'
import { Sidebar } from '@/components/shell/Sidebar'
import { TopBar } from '@/components/shell/TopBar'
import { Button } from '@/components/ui/button'
import { OnboardingTourModal } from '@/components/ux/UxHelpers'
import { useApp } from '@/context/AppContext'
import { CALM_DURATION, calmTransition } from '@/lib/motion'

const images: Record<WorkspaceId, string> = {
  'aivi-campus-os': '/campus-glass.svg',
  'hackmywebsite-io': '/security-glass.svg',
}

function RouteCards({ children, entering }: React.PropsWithChildren<{ entering: boolean }>) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    if (reduced || !root.current) return
    const selector = '.glass, .bg-card, .brand-gradient, .pipeline-lane'
    const panels = Array.from(root.current.querySelectorAll<HTMLElement>(selector))
      .filter(el => {
        // Leave child controls and Motion-managed groups to their own transitions.
        if (el.closest('[data-stagger], .fixed') || el.parentElement?.closest(selector)) return false
        if (el.matches('button:not(.stage-total,.glass-action,[class*="rounded-[20px]"]),input,select,span')) return false
        const rect = el.getBoundingClientRect()
        return rect.width > 0 && rect.top < window.innerHeight && rect.left < window.innerWidth && rect.right > 0
      })
    const animations = panels.map((panel, index) => panel.animate([
      { opacity: 0, translate: '0 20px', scale: '.955', easing: 'cubic-bezier(.18,.72,.26,1)' },
      { opacity: 1, translate: '0 -2px', scale: '1.007', offset: .68, easing: 'ease-in-out' },
      { opacity: 1, translate: '0 0', scale: '1' },
    ], {
      duration: 540,
      delay: (entering ? 235 : 0) + Math.min(index, 9) * 32,
      fill: 'backwards',
    }))
    return () => animations.forEach(animation => animation.cancel())
  },[reduced])
  return <div className="route-cards" ref={root}>{children}</div>
}

export function AppShell() {
  const { signedOut, setSignedOut, workspaceId, setWorkspaceId, setPageFilter, toast, dismissToast, setCommandOpen, setMobileMenuOpen } = useApp()
  const [loginEmail, setLoginEmail] = useState('sanjay@aivi.ai')
  const [loginPassword, setLoginPassword] = useState('••••••••••••')
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [preview,setPreview] = useState<WorkspaceId | null>(null)
  const [account,setAccount] = useState(false)
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const location = useLocation()
  const outlet = useOutlet()

  const choosing = signedOut || location.pathname === '/login'
  const wasChoosing = useRef(choosing)
  useLayoutEffect(() => { wasChoosing.current = choosing }, [choosing])
  const team = new URLSearchParams(location.search).get('team')
  const selected = choosing ? preview ?? (team === 'security' ? 'hackmywebsite-io' : team === 'campus' ? 'aivi-campus-os' : workspaceId) : workspaceId

  function enter(id:WorkspaceId) {
    setWorkspaceId(id)
    setPageFilter('pipeline','view','board',id)
    setSignedOut(false)
    setPreview(null)
    setAccount(false)
    dismissToast()
    setMobileMenuOpen(false)
    setCommandOpen(false)
    setLoginPassword('••••••••••••')
    navigate('/dashboard', {replace:true})
  }

  return (
    <div className="workspace-scene" data-login={choosing}>
      <div className="workspace-depth" aria-hidden="true">
        {WORKSPACES.map(w => (
          <motion.img key={w.id} src={images[w.id]} alt="" initial={false}
            animate={{
              opacity: w.id === selected ? 1 : 0,
              scale: reduced ? 1 : choosing ? 1.02 : 1.17,
              rotateY: reduced || w.id === selected ? 0 : w.id === 'aivi-campus-os' ? -9 : 9,
              x: reduced || w.id === selected ? '0%' : w.id === 'aivi-campus-os' ? '-5%' : '5%',
            }}
            transition={calmTransition(reduced ? 0 : 0.85)}
          />
        ))}
      </div>
      {!choosing && (
        <div className="crm-ribbon" aria-hidden="true">
          <GlassRibbon ambient />
        </div>
      )}
      <AnimatePresence initial={false}>
        {choosing ? (
          <motion.div key="entry" className="workspace-login"
            initial={{opacity:0}} animate={{opacity:1}}
            exit={{opacity:0,scale:reduced ? 1 : 1.055,rotateY:reduced ? 0 : -6,transformPerspective:1100}}
            transition={calmTransition(reduced ? 0 : .56)}>
            <div className="entry-shell">
              <div className="entry-illustration">
                <GlassRibbon compact/>
                <div className="entry-badge">{selected==='aivi-campus-os'?<GraduationCap/>:<ShieldCheck/>}</div>
              </div>
              <div className="entry-content">
                <Link to="/" className="site-brand"><img src="/favicon.svg" width="26" height="26" alt="" className="inline-block align-middle shrink-0"/>Revenue OS</Link>
                <div className="entry-inner">
                  <h1>{account?'Sign in with email':'Choose your workspace'}</h1>
                  <p>{account?'Demo access only. Use sample credentials.':'Sign in to your team’s pipeline.'}</p>
                  {!account ? <>
                    {WORKSPACES.map(w=>{
                      const campus=w.id==='aivi-campus-os'
                      const Icon=campus?GraduationCap:ShieldCheck
                      const name=campus?'Campus OS':'Hack My Website'
                      return <button key={w.id} className="entry-option" aria-label={'Sign in to '+name}
                        aria-current={selected===w.id} onPointerEnter={()=>setPreview(w.id)} onFocus={()=>setPreview(w.id)}
                        onClick={()=>enter(w.id)}>
                        <Icon/><span><strong>{name}</strong><small>{campus?'Colleges and partnerships':'Security and audits'}</small></span><ArrowRight size={18}/>
                      </button>
                    })}
                    <button className="entry-submit" onClick={()=>setAccount(true)}>Sign in with email or Google</button>
                    <small>Demo access</small>
                  </> : <>
                    <select aria-label="Workspace" className="w-full rounded-lg p-3 text-sm" value={selected} onChange={e=>setPreview(e.target.value as WorkspaceId)}>
                      <option value="aivi-campus-os">Campus OS</option>
                      <option value="hackmywebsite-io">Hack My Website</option>
                    </select>
            <form onSubmit={e=>{e.preventDefault();enter(selected)}} className="space-y-3">
              <div className="relative">
                <Mail
                  size={16}
                  strokeWidth={1.5}
                  className="pointer-events-none absolute left-3.5 top-3 text-muted-foreground"
                />
                <input
                  type="email"
                  required
                  aria-label="Email"
                  placeholder="Email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="h-10 w-full rounded-[12px] border border-border bg-muted/65 pl-10 pr-3.5 text-[14px] text-foreground placeholder:text-muted-foreground focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="relative">
                <Lock
                  size={16}
                  strokeWidth={1.5}
                  className="pointer-events-none absolute left-3.5 top-3 text-muted-foreground"
                />
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  aria-label="Password"
                  placeholder="Password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="h-10 w-full rounded-[12px] border border-border bg-muted/65 pl-10 pr-10 text-[14px] text-foreground placeholder:text-muted-foreground focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 rounded-md p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showLoginPassword ? (
                    <EyeOff size={16} strokeWidth={1.5} />
                  ) : (
                    <Eye size={16} strokeWidth={1.5} />
                  )}
                </button>
              </div>

              <Button type="submit" className="h-10 w-full rounded-[12px] text-[14px]">
                Get Started
              </Button>
            </form>

            {/* Dotted divider */}
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 border-t border-dashed border-border" />
              <span className="text-[12px] font-medium text-muted-foreground">
                Or sign in with
              </span>
              <div className="h-px flex-1 border-t border-dashed border-border" />
            </div>

            {/* Google Only (no Facebook or Apple) */}
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full rounded-[12px] bg-card/85"
              onClick={()=>enter(selected)}
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              Continue with Google
            </Button>
            <Button variant="ghost" className="w-full" onClick={()=>setAccount(false)}>Back to workspaces</Button>
                  </>}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div key="crm" className="app-ambient-bg flex h-dvh w-full overflow-hidden text-foreground"
            initial={{opacity:reduced ? 1 : 0}}
            animate={{opacity:1}}
            exit={{opacity:0}}
            transition={{...calmTransition(reduced ? 0 : .52),delay:reduced ? 0 : .16}}>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar />
        <main data-page={location.pathname.slice(1)} key={location.pathname} className="flex-1 overflow-y-auto px-4 py-5 sm:px-7 sm:py-7">
          <div className="mx-auto max-w-7xl">
            <RouteCards entering={wasChoosing.current} key={location.pathname}>{outlet}</RouteCards>
          </div>
        </main>
      </div>
      <CommandSearchDialog />
      <AddCollegeDialog />
      <AssociateSignInModal />
      <OnboardingTourModal />

      {/* Global Undo Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={calmTransition(CALM_DURATION.fast)}
            className="fixed bottom-6 right-6 z-50 flex max-w-md items-center gap-3 rounded-[16px] border border-border bg-card px-4 py-3 shadow-lg"
          >
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-foreground">{toast.title}</p>
              {toast.description && (
                <p className="truncate text-[12px] text-muted-foreground">
                  {toast.description}
                </p>
              )}
            </div>
            {toast.onUndo && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  toast.onUndo?.()
                  dismissToast()
                }}
              >
                <RotateCcw size={14} strokeWidth={1.5} />
                Undo
              </Button>
            )}
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="rounded-[8px] p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}


