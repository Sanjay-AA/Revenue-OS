import { Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useApp } from '@/context/AppContext'
import { formatINR } from '@/lib/format'
import type { Lead } from '@/types/app'

interface QuickPitchDialogProps {
  lead: Lead | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function QuickPitchDialog({
  lead,
  open,
  onOpenChange,
}: QuickPitchDialogProps) {
  const { getPlan, getStage, workspaceLabels, showToast } = useApp()

  if (!lead) return null

  const plan = getPlan(lead.plan)
  const stage = getStage(lead.stage)
  const contact = lead.contacts[0]

  const pitchText = `Hi ${contact?.name ?? 'Team'}, for ${lead.college} (${lead.city}), our ${plan.name} (${formatINR(plan.priceInr)}/yr) helps teams accelerate outcomes from ${stage.shortLabel} to full campus deployment with a 1-day free pilot session.`

  const handleCopy = () => {
    void navigator.clipboard?.writeText(pitchText)
    showToast({
      title: 'Pitch copied',
      description: `${lead.college} · ${plan.name}`,
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-[20px] border-border bg-card">
        <DialogHeader>
          <DialogTitle className="text-[16px] font-semibold text-foreground">
            Quick pitch · {lead.college}
          </DialogTitle>
          <DialogDescription className="text-[12px] text-muted-foreground">
            {workspaceLabels.planLabel}: {plan.name} ({formatINR(plan.priceInr)}) · Copy-only
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-[12px] border border-border bg-muted/60 p-4 text-[14px] leading-relaxed text-foreground">
          {pitchText}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={handleCopy}>
            <Copy size={16} strokeWidth={1.75} />
            Copy pitch
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
