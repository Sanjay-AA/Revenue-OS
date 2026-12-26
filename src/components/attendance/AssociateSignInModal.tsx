import { LogIn } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { GlassSelect } from '@/components/ui/glass-select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useApp } from '@/context/AppContext'

export function AssociateSignInModal() {
  const { role, associateSignedInToday, signInAssociateToday, activeWorkspace } =
    useApp()
  const [dismissed, setDismissed] = useState(false)
  const [checkInTime, setCheckInTime] = useState('10:15 IST')

  const open = role === 'Associate' && !associateSignedInToday && !dismissed

  const handleSignIn = () => {
    signInAssociateToday(checkInTime)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setDismissed(true)
      }}
    >
      <DialogContent className="max-w-sm rounded-[20px] border-border bg-card">
        <DialogHeader>
          <DialogTitle className="text-[16px] font-semibold text-foreground">
            Daily sign-in
          </DialogTitle>
          <DialogDescription className="text-[12px] text-muted-foreground">
            Mark your attendance for {activeWorkspace.name}. Check-ins after 10:30 IST
            are marked Late.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 pt-1">
          <label className="block space-y-1.5 text-[12px] font-medium text-muted-foreground">
            <span>Check-in time (IST)</span>
            <GlassSelect
              value={checkInTime}
              onValueChange={setCheckInTime}
              className="w-full"
              options={[
                { value: '09:45 IST', label: '09:45 IST (Present)' },
                { value: '10:15 IST', label: '10:15 IST (Present)' },
                { value: '10:45 IST', label: '10:45 IST (Late · after 10:30)' },
                { value: '11:10 IST', label: '11:10 IST (Late · after 10:30)' },
              ]}
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setDismissed(true)}>
              Later
            </Button>
            <Button onClick={handleSignIn}>
              <LogIn size={16} strokeWidth={1.75} />
              Sign in for today
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
