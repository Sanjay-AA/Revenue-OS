import { Check, Copy, Eye, EyeOff, RefreshCw, PanelLeft, PanelTop, Webhook } from 'lucide-react'
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useApp } from '@/context/AppContext'

export function SettingsPage() {
  const {
    activeWorkspace,
    navigation,
    setNavigation,
    workspaceLabels,
    dailyTarget,
    setDailyTarget,
    setTourOpen,
    showToast,
  } = useApp()

  const [webhookUrl, setWebhookUrl] = useState(
    `https://dialer.revenue-os.local/webhooks/${activeWorkspace.id}`
  )
  const [webhookSecret, setWebhookSecret] = useState(
    `whsec_${activeWorkspace.shortCode.toLowerCase()}_9f82a4c7e19b4d02a71e`
  )
  const [revealSecret, setRevealSecret] = useState(false)
  const [draftTarget, setDraftTarget] = useState(String(dailyTarget))

  const maskedSecret = `${webhookSecret.slice(0, 10)}${'•'.repeat(16)}${webhookSecret.slice(-4)}`

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = Number(draftTarget)
    if (Number.isFinite(parsed) && parsed >= 10) {
      setDailyTarget(parsed)
    }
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
        <p className="text-[13px] text-muted-foreground">
          Manage daily rep targets, and dialer integration.
        </p>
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
            Light mode
          </p>
          <p className="mt-1.5 text-[12px] text-muted-foreground">Blue glass · Soft gradients</p>
        </div>
        <div className="rounded-[20px] border border-border bg-card p-5">
          <p className="text-[12px] font-medium text-muted-foreground">Daily target</p>
          <p className="mt-2 text-[22px] font-bold leading-tight text-foreground tabular-nums">
            {dailyTarget} calls
          </p>
          <p className="mt-1.5 text-[12px] text-muted-foreground">Per rep daily goal</p>
        </div>
      </div>

      <section className="crm-row rounded-[20px] border border-border bg-card p-5" aria-labelledby="workspace-heading">
        <div>
          <h2 id="workspace-heading" className="text-base font-semibold">Workspace</h2>
          <p className="crm-note">Navigation position · Saved automatically on this device</p>
        </div>
        <div role="group" aria-label="Navigation position" className="flex gap-2">
          {(['left','top'] as const).map(position => (
            <Button key={position} type="button" aria-pressed={navigation===position}
              variant={navigation===position?'default':'outline'}
              onClick={()=>{if(navigation!==position)setNavigation(position)}}>
              {position==='left'?<PanelLeft/>:<PanelTop/>}
              {position==='left'?'Left sidebar':'Top bar'}
            </Button>
          ))}
        </div>
      </section>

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
                value={draftTarget}
                onChange={(e) => setDraftTarget(e.target.value)}
                className="h-9 w-full rounded-[10px] border border-input bg-card px-3 text-[14px] text-foreground tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <span className="block text-[11px] font-normal text-muted-foreground">
                Used to calculate progress bars on Today and Team call pace.
              </span>
            </label>

            <div className="flex items-center justify-between pt-1">
              <div>
                <p className="font-medium text-foreground">Onboarding tour</p>
                <p className="text-[11px] text-muted-foreground">
                  Replay the 4-step walkthrough for new team members.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setTourOpen(true)}
              >
                Replay tour
              </Button>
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
