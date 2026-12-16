'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'

/**
 * Zet de quote onder de zin wie als ze anders naast de polaroid zou vallen.
 * Onder 1024px doet het kenmerk niets: daar staat de quote in de leesvolgorde.
 */
export default function VerhaalMaat({
  className,
  stack,
  children,
}: {
  className: string
  stack: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const story = ref.current
    if (!story) return

    const place = () => {
      if (!window.matchMedia('(min-width: 1024px)').matches) return
      const polaroid = story.querySelector<HTMLElement>('[data-polaroid]')
      const section = story.querySelector<HTMLElement>('[data-quote-part]')
      const quote = story.querySelector<HTMLElement>('[data-pull]')
      if (!polaroid || !section || !quote) return

      const railBottom = polaroid.getBoundingClientRect().bottom
      const sectionBox = section.getBoundingClientRect()
      const quoteTop = sectionBox.top + sectionBox.height / 2 - quote.offsetHeight / 2
      const overlaps = quoteTop < railBottom + 48
      const stacked = story.getAttribute('data-quote-stack') === 'true'
      if (overlaps && !stacked) story.setAttribute('data-quote-stack', 'true')
      if (!overlaps && stacked) story.removeAttribute('data-quote-stack')
    }

    place()
    const observer = new ResizeObserver(place)
    observer.observe(story)
    window.addEventListener('resize', place)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', place)
    }
  }, [])

  return (
    <div ref={ref} className={className} {...(stack ? { 'data-quote-stack': 'true' } : {})}>
      {children}
    </div>
  )
}
