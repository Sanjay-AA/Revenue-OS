import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import * as React from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-[13px] font-semibold transition-[color,background-color,border-color,opacity,transform] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-[1px] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-[18px] [&_svg]:shrink-0 cursor-pointer',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90 dark:rounded-full dark:bg-primary dark:text-primary-foreground dark:shadow-[0_6px_18px_rgba(0,0,0,0.3)] dark:hover:bg-primary/90',
        destructive:
          'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 dark:rounded-full dark:bg-red-500/15 dark:text-red-300 dark:border-red-400/25',
        outline:
          'border border-border bg-card text-foreground shadow-2xs hover:bg-muted dark:rounded-full dark:bg-white/[0.08] dark:text-foreground dark:border-border dark:backdrop-blur-md dark:shadow-none dark:hover:bg-white/[0.14]',
        secondary:
          'bg-secondary text-secondary-foreground border border-primary/10 hover:bg-secondary/80 dark:rounded-full dark:bg-white/[0.08] dark:text-foreground dark:border-border dark:backdrop-blur-md dark:hover:bg-white/[0.14]',
        ghost:
          'text-muted-foreground hover:bg-muted hover:text-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-3.5',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-10 px-5',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
