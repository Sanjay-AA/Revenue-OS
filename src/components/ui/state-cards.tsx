import { AlertCircle, Inbox, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function LoadingState({ rows = 4 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading content"
      className="space-y-3 rounded-[20px] border border-border bg-card p-5 shadow-2xs"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-12 w-full animate-pulse rounded-[10px] bg-muted"
        />
      ))}
    </div>
  )
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-border bg-card p-10 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[10px] bg-muted text-muted-foreground">
        <Inbox size={18} strokeWidth={1.5} />
      </div>
      <h3 className="text-[14px] font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-[12px] text-muted-foreground">{description}</p>
      {actionLabel && onAction && (
        <Button size="sm" variant="outline" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[20px] border border-red-200 bg-card p-10 text-center"
    >
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[10px] bg-red-50 dark:bg-rose-400/15 text-red-700 dark:text-rose-300">
        <AlertCircle size={18} strokeWidth={1.5} />
      </div>
      <h3 className="text-[14px] font-semibold text-foreground">Something went wrong</h3>
      <p className="mt-1 max-w-sm text-[12px] text-muted-foreground">{message}</p>
      <Button size="sm" variant="outline" onClick={onRetry} className="mt-4">
        <RefreshCw size={14} strokeWidth={1.5} />
        Retry
      </Button>
    </div>
  )
}
