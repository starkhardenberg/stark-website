'use client'

import { useLayoutEffect, useRef } from 'react'
import styles from './HandScript.module.css'

type Props = {
  src: string
  label: string
  width: number
  height: number
  rotate?: number
}

/** Verbergt de inkt pas als dit script draait. Zonder JavaScript blijft het handschrift staan. */
const ARM =
  "(function(s){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var n=s.parentElement&&s.parentElement.querySelector('[data-hand]');if(n&&n.getAttribute('data-ink')!=='write')n.setAttribute('data-ink','wait')}catch(e){}})(document.currentScript)"

/** Zwarte inkt op doorzichtig, getoond als oranje masker. */
export default function HandScript({ src, label, width, height, rotate = 0 }: Props) {
  const frameRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const frame = frameRef.current
    const ink = frame?.querySelector<HTMLElement>('[data-hand]')
    if (!frame || !ink) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ink.removeAttribute('data-ink')
      return
    }
    if (ink.getAttribute('data-ink') === 'write') return
    ink.setAttribute('data-ink', 'wait')

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry || entry.intersectionRatio < 0.4) return
        ink.setAttribute('data-ink', 'write')
        observer.disconnect()
      },
      { threshold: [0.4] },
    )
    observer.observe(frame)
    return () => observer.disconnect()
  }, [])

  return (
    <span
      ref={frameRef}
      role="img"
      aria-label={label}
      className={styles.frame}
      style={{
        width,
        height,
        transform: rotate ? `rotate(${rotate}deg)` : undefined,
      }}
    >
      <script dangerouslySetInnerHTML={{ __html: ARM }} />
      <span
        data-hand=""
        aria-hidden
        className={styles.script}
        suppressHydrationWarning
        style={{
          WebkitMaskImage: `url(${src})`,
          maskImage: `url(${src})`,
        }}
      />
    </span>
  )
}
