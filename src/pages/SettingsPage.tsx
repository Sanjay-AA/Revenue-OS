import { Check, Copy, Eye, EyeOff, Moon, RefreshCw, Sun, Webhook } from 'lucide-react'
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useApp } from '@/context/AppContext'
import { cn } from '@/lib/utils'

export function SettingsPage() {
  const { activeWorkspace, workspaceLabels, theme, setTheme, showToast } = useApp()

  const [webhookUrl, setWebhookUrl] = useState(
    `https://dialer.revenue-os.local/webhooks/${activeWorkspace.id}`
  )
  const [webhookSecret, setWebhookSecret] = useState(
    `whsec_${activeWorkspace.shortCode.toLowerCase()}_9f82a4c7e19b4d02a71e`
  )
  const [revealSecret, setRevealSecret] = useState(false)
  const [dailyTarget, setDailyTarget] = useState('45')

  const maskedSecret = `${webhookSecret.slice(0, 10)}${'•'.repeat(16)}${webhookSecret.slice(-4)}`

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    showToast({
      title: 'Settings saved',
      description: `${activeWorkspace.name} configuration updated.`,
    })
  }

  const handleCopySecret = () => {
    void navigator.clipboard?.writeText(webhookSecret)
    showToast({
      title: 'Webhook secret copied',
      description: 'Keep this signing secret private.',
    })
  }

  const handleRotateSecret = () => {
    const randomPart = Math.random().toString(36).slice(2, 14)
    setWebhookSecret(`whsec_${activeWorkspace.shortCode.toLowerCase()}_${randomPart}`)
    showToast({
      title: 'Webhook secret rotated',
      description: 'New mock signing secret generated.',
    })
  }

  return (
    <div className="space-y-4">
      {/* Transparent Header (like Pipeline) */}
      <div className="flex flex-col gap-1">
        <p className="text-[12px] font-medium text-muted-foreground">
          {activeWorkspace.name} · Configuration
        </p>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-foreground">
          Settings
        </h1>
      </div>

      {/* 1 Gradient Highlight Summary Card + 2 Clean Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="brand-gradient rounded-[20px] p-5 text-white shadow-sm">
          <p className="text-[12px] font-medium text-white/80">Active workspace</p>
          <p className="mt-2 text-[22px] font-bold leading-tight">
            {activeWorkspace.name}
          </p>
          <p className="mt-1.5 text-[12px] text-white/80">{activeWorkspace.subtitle}</p>
        </div>
        <div className="rounded-[20px] border border-border bg-card p-5">
          <p className="text-[12px] font-medium text-muted-foreground">Appearance</p>
          <p className="mt-2 text-[22px] font-bold leading-tight capitalize text-foreground">
            {theme} mode
          </p>
          <p className="mt-1.5 text-[12px] text-muted-foreground">Switchable below</p>
        </div>
        <div className="rounded-[20px] border border-border bg-card p-5">
          <p className="text-[12px] font-medium text-muted-foreground">Daily target</p>
          <p className="mt-2 text-[22px] font-bold leading-tight text-foreground tabular-nums">
            {dailyTarget} calls
          </p>
          <p className="mt-1.5 text-[12px] text-muted-foreground">Per rep daily goal</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Workspace Preferences */}
        <section className="rounded-[20px] border border-border bg-card p-5 shadow-2xs space-y-4">
          <h2 className="text-[16px] font-semibold text-foreground">
            Workspace preferences
          </h2>
          <div className="space-y-3 text-[12px]">
            <label className="block space-y-1.5 font-medium text-muted-foreground">
              <span>Workspace name</span>
              <input
                type="text"
                readOnly
                value={activeWorkspace.name}
                className="h-9 w-full rounded-[10px] border border-input bg-muted/60 px-3 text-[14px] text-muted-foreground"
              />
            </label>
            <label className="block space-y-1.5 font-medium text-muted-foreground">
              <span>Entity label</span>
              <input
                type="text"
                readOnly
                value={`${workspaceLabels.entitySingular} / ${workspaceLabels.entityPlural}`}
                className="h-9 w-full rounded-[10px] border border-input bg-muted/60 px-3 text-[14px] text-muted-foreground"
              />
            </label>
            <label className="block space-y-1.5 font-medium text-muted-foreground">
              <span>Daily call target</span>
              <input
                type="number"
                min={10}
                max={200}
                value={dailyTarget}
                onChange={(e) => setDailyTarget(e.target.value)}
                className="h-9 w-full rounded-[10px] border border-input bg-card px-3 text-[14px] text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </label>

            <div className="space-y-1.5 pt-1 font-medium text-muted-foreground">
              <span>Theme</span>
              <div className="inline-flex h-9 w-full rounded-[10px] border border-border bg-muted p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setTheme('light')
                    showToast({ title: 'Switched to Light theme' })
                  }}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-1.5 rounded-[8px] text-[13px] font-medium transition-colors cursor-pointer',
                    theme === 'light'
                      ? 'bg-card text-foreground shadow-2xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Sun size={15} strokeWidth={1.5} />
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTheme('dark')
                    showToast({ title: 'Switched to Dark theme' })
                  }}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-1.5 rounded-[8px] text-[13px] font-medium transition-colors cursor-pointer',
                    theme === 'dark'
                      ? 'bg-card text-foreground shadow-2xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Moon size={15} strokeWidth={1.5} />
                  Dark
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Dialer Webhook with Masked Secret */}
        <section className="rounded-[20px] border border-border bg-card p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Webhook size={18} strokeWidth={1.5} className="text-primary" />
            <h2 className="text-[16px] font-semibold text-foreground">
              Dialer webhook
            </h2>
          </div>

          <div className="space-y-3 text-[12px]">
            <label className="block space-y-1.5 font-medium text-muted-foreground">
              <span>Endpoint URL</span>
              <input
                type="url"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                className="h-9 w-full rounded-[10px] border border-input bg-card px-3 font-mono text-[12px] text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </label>

            <div className="space-y-1.5 font-medium text-muted-foreground">
              <span>Signing secret</span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  aria-label="Dialer webhook signing secret"
                  value={revealSecret ? webhookSecret : maskedSecret}
                  className="h-9 flex-1 rounded-[10px] border border-input bg-muted/40 px-3 font-mono text-[12px] text-foreground"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  aria-label={revealSecret ? 'Hide secret' : 'Reveal secret'}
                  onClick={() => setRevealSecret((prev) => !prev)}
                >
                  {revealSecret ? (
                    <EyeOff size={16} strokeWidth={1.5} />
                  ) : (
                    <Eye size={16} strokeWidth={1.5} />
                  )}
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  aria-label="Copy secret"
                  onClick={handleCopySecret}
                >
                  <Copy size={16} strokeWidth={1.5} />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  aria-label="Rotate secret"
                  onClick={handleRotateSecret}
                >
                  <RefreshCw size={16} strokeWidth={1.5} />
                </Button>
              </div>
              <p className="text-[12px] text-muted-foreground">
                Verifies incoming call-completion events from your cloud dialer.
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit">
              <Check size={16} strokeWidth={1.75} />
              Save settings
            </Button>
          </div>
        </section>
      </form>
    </div>
  )
}
