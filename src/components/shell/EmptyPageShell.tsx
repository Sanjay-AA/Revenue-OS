import type { LucideIcon } from 'lucide-react'
import { useApp } from '@/context/AppContext'

interface EmptyPageShellProps {
  title: string
  description: string
  icon: LucideIcon
}

export function EmptyPageShell({ title, description, icon: Icon }: EmptyPageShellProps) {
  const { activeWorkspace, workspaceLabels, role, leads, reps, callLogs } = useApp()

  return (
    <div className="space-y-6">
      {/* Single pink-magenta hero card per screen */}
      <section className="hero-gradient rounded-[12px] p-6 text-white shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wider text-white/80 uppercase">
              {activeWorkspace.name} · {role}
            </p>
            <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
            <p className="max-w-2xl text-sm text-white/85">{description}</p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-white/15 backdrop-blur-xs">
            <Icon className="h-5 w-5 text-white" />
          </div>
        </div>
      </section>

      {/* Empty white card container */}
      <section className="flex min-h-[320px] flex-col items-center justify-center rounded-[12px] border border-dashed border-border bg-card p-8 text-center shadow-xs">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[12px] bg-secondary text-primary">
          <Icon className="h-6 w-6" />
        </div>
        <h3 className="text-base font-semibold text-foreground">{title} Workspace</h3>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          This is an empty shell page for {title}. Content and workflows will be added next.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
          <span>{leads.length} {workspaceLabels.entityPlural}</span>
          <span>·</span>
          <span>{reps.length} {workspaceLabels.repLabel}s</span>
          <span>·</span>
          <span>{callLogs.length} Call Logs</span>
        </div>
      </section>
    </div>
  )
}
