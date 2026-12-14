'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { amsterdamTodayIso } from '@/content/momentum-startdata'
import { samenStarkBanner, type SamenStarkBannerDates } from '@/content/samen-stark'
import styles from './SamenStarkBanner.module.css'

export default function SamenStarkBanner({
  initial,
  previewToday,
}: {
  initial: SamenStarkBannerDates | null
  previewToday?: string
}) {
  const pathname = usePathname()
  const [dates, setDates] = useState(initial)

  useEffect(() => {
    const next = samenStarkBanner(previewToday ?? amsterdamTodayIso())
    setDates((current) => (current?.when === next?.when ? current : next))
  }, [previewToday])

  if (!dates || pathname === '/samen-stark') return null

  return (
    <>
      <style>{`:root{--announce-bar:40px;--announce-gap:14px}@media(max-width:899px){:root{--announce-gap:10px}}`}</style>
      <a href="/samen-stark" className={styles.bar} data-plausible="Samen STARK balk">
        <span className={styles.long}>
          Gratis proefles op {dates.when}
          <span className={styles.dot} aria-hidden="true">
            ·
          </span>
          <span className={styles.mark}>Dit doen we maar 2× per jaar</span>
          <span className={styles.dot} aria-hidden="true">
            ·
          </span>
          <span className={styles.emph}>Samen STARK! →</span>
        </span>
        <span className={styles.short}>
          Gratis proefles
          <span className={styles.dot} aria-hidden="true">
            ·
          </span>
          <span className={`${styles.mark} ${styles.emph}`}>Maar 2× per jaar →</span>
        </span>
      </a>
    </>
  )
}
