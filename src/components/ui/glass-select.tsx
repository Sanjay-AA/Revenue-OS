import { Check, ChevronDown } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

export interface GlassSelectOption {
  value: string
  label: string
  dotColor?: string
}

interface GlassSelectProps {
  value: string
  onValueChange: (value: string) => void
  options: GlassSelectOption[]
  placeholder?: string
  ariaLabel?: string
  className?: string
  align?: 'start' | 'end'
}

export function GlassSelect({
  value,
  onValueChange,
  options,
  placeholder = 'Select...',
  ariaLabel,
  className,
  align = 'start',
}: GlassSelectProps) {
  const selected = options.find((o) => o.value === value)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          className={cn(
            'inline-flex h-9 items-center justify-between gap-2 rounded-[10px] border border-input bg-card px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
            className
          )}
        >
          <span className="flex min-w-0 items-center gap-2 truncate">
            {selected?.dotColor && (
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: selected.dotColor }}
              />
            )}
            <span className="truncate">{selected?.label ?? placeholder}</span>
          </span>
          <ChevronDown size={14} strokeWidth={1.5} className="shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="max-h-72 min-w-[12rem] overflow-y-auto">
        {options.map((option) => {
          const isSelected = option.value === value
          return (
            <DropdownMenuItem
              key={option.value}
              onClick={() => onValueChange(option.value)}
              className="flex items-center justify-between gap-3"
            >
              <span className="flex min-w-0 items-center gap-2.5 truncate">
                {option.dotColor && (
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: option.dotColor }}
                  />
                )}
                <span className="truncate">{option.label}</span>
              </span>
              {isSelected && (
                <Check size={15} strokeWidth={1.75} className="shrink-0 text-primary" />
              )}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
