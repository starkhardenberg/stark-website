'use client'

import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { amsterdamTodayIso } from '@/content/momentum-startdata'
import {
  WORKSHOP_ADEMHALING,
  visibleWorkshopDates,
  workshopAanmeldBericht,
  workshopUitnodiging,
} from '@/content/workshop-ademhaling'
import { whatsappDeepLink, whatsappUrl } from '@/lib/contact'
import { STARK_CTA, STARK_CTA_PRIMARY } from '@/lib/stark-cta'
import styles from '@/app/verhalen/verhalen.module.css'

type Props = {
  workshop?: string
  pagina: string
  programma: ReactNode
  fallbackHref: string
  fallbackLabel: string
  ctaClassName: string
}

function isMobileDevice() {
  if (typeof navigator === 'undefined') return false
  return /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent)
}

export default function VerhaalTwijfelActies({
  workshop,
  pagina,
  programma,
  fallbackHref,
  fallbackLabel,
  ctaClassName,
}: Props) {
  const [today, setToday] = useState<string | null>(null)

  useEffect(() => {
    setToday(amsterdamTodayIso())
  }, [])

  const volgende =
    workshop === WORKSHOP_ADEMHALING && today ? visibleWorkshopDates(today)[0] : undefined
  const bericht = volgende ? workshopAanmeldBericht(volgende) : ''
  const href = volgende ? whatsappUrl(bericht) : fallbackHref
  const label = volgende ? 'App om mee te doen' : fallbackLabel

  function openWhatsApp(event: MouseEvent<HTMLAnchorElement>) {
    if (!volgende || !isMobileDevice()) return
    event.preventDefault()
    window.location.href = whatsappDeepLink(bericht)
    window.setTimeout(() => {
      if (document.visibilityState === 'visible') {
        window.location.href = href
      }
    }, 1200)
  }

  return (
    <>
      {volgende ? <p className={styles.doubtWorkshop}>{workshopUitnodiging(volgende)}</p> : null}
      <div className={styles.doubtActions}>
        {today === null && workshop === WORKSHOP_ADEMHALING ? null : (
          <a
            className={`${ctaClassName} ${STARK_CTA} ${STARK_CTA_PRIMARY}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={openWhatsApp}
          >
            {label}
          </a>
        )}
        <a className={styles.doubtMore} href={pagina}>
          Meer over {programma}
        </a>
      </div>
    </>
  )
}
