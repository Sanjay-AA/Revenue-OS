import { useReducedMotion } from 'motion/react'
import type { Transition, Variants } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

/**
 * Calm motion system: no bounce, cubic-bezier [0.16, 1, 0.3, 1], 150-500ms.
 */
export const CALM_EASE = [0.16, 1, 0.3, 1] as const

export const CALM_DURATION = {
  fast: 0.15, // 150ms: hover lift, button press
  base: 0.24, // 240ms: sidebar pill, drawer slide, card enter, kanban reorder
  slow: 0.3,  // 300ms: KPI count-up / chart draw
} as const

export const calmTransition = (
  duration: number = CALM_DURATION.base
): Transition => ({
  type: 'tween',
  ease: CALM_EASE,
  duration,
})

export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.06,
    },
  },
}

export const cardRiseVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 28,
    scale: 0.94,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: calmTransition(0.42),
  },
}

export const drawerBackdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: calmTransition(0.22),
  },
  exit: {
    opacity: 0,
    transition: calmTransition(0.18),
  },
}

export const drawerPanelVariants: Variants = {
  hidden: { x: '100%' },
  visible: {
    x: 0,
    transition: calmTransition(0.28),
  },
  exit: {
    x: '100%',
    transition: calmTransition(0.22),
  },
}

export const todayRowVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: calmTransition(0.22),
  },
  exit: {
    opacity: 0,
    height: 0,
    paddingTop: 0,
    paddingBottom: 0,
    transition: calmTransition(0.24),
  },
}

export const pageTransitionVariants: Variants = {
  initial: {
    opacity: 0,
    y: 24,
    scale: 0.975,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: calmTransition(0.38),
  },
  exit: {
    opacity: 0,
    y: -12,
    scale: 0.985,
    transition: calmTransition(0.18),
  },
}

export const hoverLiftMotion = {
  whileHover: { y: -2 },
  transition: calmTransition(CALM_DURATION.fast),
} as const

export const kanbanLayoutTransition: Transition = calmTransition(CALM_DURATION.base)

interface CountUpNumberProps {
  value: number
  format?: (n: number) => string
}

/**
 * Counts up once on initial mount (450ms, calm easing). Respects reduced motion.
 */
export function CountUpNumber({
  value,
  format = (n) => String(Math.round(n)),
}: CountUpNumberProps) {
  const prefersReduced = useReducedMotion()
  const hasAnimatedRef = useRef(false)
  const [displayValue, setDisplayValue] = useState(() =>
    prefersReduced ? value : 0
  )

  useEffect(() => {
    if (prefersReduced || hasAnimatedRef.current) {
      setDisplayValue(value)
      return
    }

    hasAnimatedRef.current = true
    const startTime = performance.now()
    const durationMs = CALM_DURATION.slow * 1000
    let rafId = 0

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / durationMs)
      // Smooth ease-out curve approximating [0.16, 1, 0.3, 1]
      const eased = 1 - Math.pow(1 - progress, 4)
      setDisplayValue(value * eased)

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        setDisplayValue(value)
      }
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [value, prefersReduced])

  return format(displayValue)
}
