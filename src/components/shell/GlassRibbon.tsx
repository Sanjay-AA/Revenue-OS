import { useEffect, useRef } from 'react'

/** A stack of glass fins, rotating about the axis of the ribbon. */
export function GlassRibbon({ compact = false, ambient = false }: { compact?: boolean; ambient?: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const count = compact ? 38 : ambient ? 48 : 66
  useEffect(() => {
    const node = root.current
    if (!node) return
    const fins = Array.from(node.children) as HTMLElement[]
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const start = performance.now()
    let frame = 0
    let visible = true
    let lastFrame = -Infinity
    let scroll = window.scrollY
    function draw(time:number) {
      const reduced = preference.matches
      if (ambient && !reduced && time-lastFrame < 30) {
        frame = requestAnimationFrame(draw)
        return
      }
      scroll += (window.scrollY - scroll) * (reduced ? 1 : 1 - Math.exp((lastFrame - time) / 80))
      lastFrame = time
      const phase = reduced ? 0 : ambient ? (time - start) / 9000 : time / 3600
      const progress = compact || ambient ? 0 : scroll / Math.max(1,window.innerHeight)
      const turn = phase + progress * 1.7
      fins.forEach((fin,i) => {
        const u = i / (count - 1)
        const angle = u * 415 - 28 + turn * 42
        const y = Math.sin(u * Math.PI * 3.2 + turn) * 13
        fin.style.transform = 'translate(-50%, -50%) translateY('+y+'%) rotateY(-31deg) rotateX('+angle+'deg)'
      })
      if (!reduced && visible) frame = requestAnimationFrame(draw)
    }
    const refresh = () => {
      cancelAnimationFrame(frame)
      if (visible) draw(performance.now())
    }
    preference.addEventListener('change', refresh)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      refresh()
    })
    observer.observe(node)
    draw(start)
    return () => {
      preference.removeEventListener('change', refresh)
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  },[ambient,compact,count])
  return <div className={'glass-ribbon'+(compact?' compact':'')} ref={root} aria-hidden="true">
    {Array.from({length:count},(_,i)=><i key={i} style={{left:100*i/(count-1)+'%'}}/>)}
  </div>
}

