'use client'

import type { MouseEvent, ReactNode } from 'react'
import {
  hrefWhatsAppKennismaking,
  whatsappDeepLink,
  whatsappUrl,
} from '@/lib/contact'

type Props = {
  className?: string
  children: ReactNode
  message?: string
}

function isMobileDevice() {
  if (typeof navigator === 'undefined') return false
  return /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent)
}

export default function WhatsAppLink({ className, children, message }: Props) {
  const href = message ? whatsappUrl(message) : hrefWhatsAppKennismaking

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (!isMobileDevice()) return

    event.preventDefault()
    const deep = whatsappDeepLink(message)
    window.location.href = deep

    window.setTimeout(() => {
      if (document.visibilityState === 'visible') {
        window.location.href = href
      }
    }, 1200)
  }

  return (
    <a
      href={href}
      className={className}
      onClick={handleClick}
      rel="noopener noreferrer"
    >
      {children}
    </a>
  )
}
