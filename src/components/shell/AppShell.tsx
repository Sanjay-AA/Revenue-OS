import { Eye, EyeOff, Lock, LogIn, Mail, RotateCcw, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import React, { useState } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { AssociateSignInModal } from '@/components/attendance/AssociateSignInModal'
import { AddCollegeDialog } from '@/components/shell/AddCollegeDialog'
import { CommandSearchDialog } from '@/components/shell/CommandSearchDialog'
import { LoginInteractiveBg } from '@/components/shell/LoginInteractiveBg'
import { Sidebar } from '@/components/shell/Sidebar'
import { TopBar } from '@/components/shell/TopBar'
import { Button } from '@/components/ui/button'
import { useApp } from '@/context/AppContext'
import { CALM_DURATION, calmTransition, pageTransitionVariants } from '@/lib/motion'

export function AppShell() {
  const { signedOut, setSignedOut, toast, dismissToast, showToast } = useApp()
  const [loginEmail, setLoginEmail] = useState('sanjay@aivi.ai')
  const [loginPassword, setLoginPassword] = useState('••••••••••••')
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [bgOffset, setBgOffset] = useState({ x: 0, y: 0 })
  const location = useLocation()
  const outlet = useOutlet()

  const handleMockLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setSignedOut(false)
    showToast({
      title: 'Signed in',
      description: `Welcome back, ${loginEmail || 'Sanjay Kumar'}`,
    })
  }

  const handleGoogleLogin = () => {
    setSignedOut(false)
    showToast({
      title: 'Signed in with Google',
      description: 'Mock Google workspace session active.',
    })
  }

  if (signedOut) {
    return (
      <div
        onMouseMove={(e) => {
          const x = (e.clientX / window.innerWidth - 0.5) * 2
          const y = (e.clientY / window.innerHeight - 0.5) * 2
          setBgOffset({ x, y })
        }}
        className="app-ambient-bg relative flex min-h-screen flex-col items-center justify-center overflow-hidden p-6"
      >
        <LoginInteractiveBg offset={bgOffset} />

        {/* Top-left brand mark */}
        <div className="absolute left-6 top-6 z-20">
          <span className="text-[18px] font-bold tracking-tight text-foreground">
            Revenue <span className="brand-gradient-text">OS</span>
          </span>
        </div>

        {/* Centered Frosted Glass Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={calmTransition(CALM_DURATION.base)}
          className="relative z-20 w-full max-w-[400px] overflow-hidden rounded-[26px] border border-white/80 bg-card p-7 shadow-[0_24px_60px_rgba(15,23,42,0.08)] backdrop-blur-2xl dark:border-white/10 dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
        >
          {/* Soft top aura inside card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-primary/[0.09] via-pink-500/[0.04] to-transparent"
          />

          <div className="relative space-y-6">
            {/* Top floating icon + heading */}
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] border border-white/80 bg-white/85 text-foreground shadow-[0_6px_18px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-muted">
                <LogIn size={20} strokeWidth={1.75} />
              </div>
              <h1 className="text-[22px] font-bold tracking-tight text-foreground">
                Sign in with email
              </h1>
              <p className="mt-1.5 max-w-[270px] text-[13px] leading-relaxed text-muted-foreground">
                Bring your pipeline, calls, and campus deals together.
              </p>
            </div>

            <form onSubmit={handleMockLogin} className="space-y-3">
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

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    showToast({
                      title: 'Password reset',
                      description: 'Mock mode — enter any email and password to sign in.',
                    })
                  }
                  className="text-[12px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  Forgot password?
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
              onClick={handleGoogleLogin}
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
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="app-ambient-bg flex h-screen w-full overflow-hidden text-foreground">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-7xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                variants={pageTransitionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                {outlet}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
      <CommandSearchDialog />
      <AddCollegeDialog />
      <AssociateSignInModal />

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
    </div>
  )
}
