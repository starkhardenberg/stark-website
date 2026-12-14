'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePathname } from 'next/navigation'
import { BOOKINGS_URL } from '@/content/samen-stark'
import { CTA_KENNISMAKING_LABEL, hrefContactAlgemeen, hrefKennismaking } from '@/lib/contact'
import { STARK_CTA, STARK_CTA_NAV, STARK_CTA_PRIMARY } from '@/lib/stark-cta'
import styles from './Nav.module.css'

const NAV_TABS = [
  { id: 'trainen', label: 'Trainen', href: '/trainen' },
  { id: 'coaching', label: 'Coaching', href: '/coaching' },
  { id: 'zakelijk', label: 'Zakelijk', href: '/zakelijk' },
  { id: 'team', label: 'Wie wij zijn', href: '/team' },
  { id: 'contact', label: 'Contact', href: hrefContactAlgemeen, isContact: true },
] as const

/** Paden die een dienst-tab actief maken.
 *  Subpagina's (Momentum, Impact) bewust níet: daar liegt een omhooggeklapte
 *  hoofdtab over waar je bent. Terug via het woordmerk of de tab zelf. */
const TAB_ACTIVE_PREFIXES: Record<string, string[]> = {
  coaching: ['/coaching'],
  trainen: ['/trainen'],
  zakelijk: ['/zakelijk', '/zakelijk-v2'],
  team: ['/team'],
}

/** Bovenaan een wit vlak: witte labels hebben meteen de donkere balk nodig. */
const SOLID_PATHS = new Set(['/privacy', '/voorwaarden', '/drop-in'])

function needsSolid(pathname: string) {
  if (SOLID_PATHS.has(pathname)) return true
  return pathname === '/verhalen' || pathname.startsWith('/verhalen/')
}

export default function Nav({
  variant = 'dark',
  compact = false,
  hideBurger = false,
  hideTabs = false,
  backHref = '/',
  backLabel = 'Home',
  align = 'end',
  deep = false,
  heroBar = false,
  centerCta = false,
  ctaLabel = CTA_KENNISMAKING_LABEL,
  ctaHref = hrefKennismaking,
  hideCta = false,
}: {
  variant?: 'dark' | 'light'
  compact?: boolean
  hideBurger?: boolean
  /** Verberg de desktop-tabrij (subpagina's: teruglink + CTA + Menu blijven) */
  hideTabs?: boolean
  backHref?: string
  backLabel?: string
  /** end = CTA/menu rechts (standaard); start = links */
  align?: 'start' | 'end'
  /** Homepage-hero: CTA lager in het videobeeld */
  deep?: boolean
  /** Eigen donkere balk boven de hero, niet over de foto */
  heroBar?: boolean
  /** Foto over de volle breedte: knop in het midden. Vanaf de gesplitste hero blijft hij rechts. */
  centerCta?: boolean
  /** Override standaard "Plan kennismaking" (bijv. zakelijk: Plan een gesprek) */
  ctaLabel?: string
  ctaHref?: string
  /** Deze pagina ís de afspraak. Geen tweede oranje knop in het menu. */
  hideCta?: boolean
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const solid = needsSolid(pathname)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) {
      document.body.style.overflow = ''
      return
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  useEffect(() => () => {
    document.body.style.overflow = ''
  }, [])

  function isTabActive(tab: (typeof NAV_TABS)[number]) {
    if ('isContact' in tab && tab.isContact) {
      return pathname.startsWith('/contact')
    }
    const prefixes = TAB_ACTIVE_PREFIXES[tab.id]
    if (!prefixes) return 'href' in tab && pathname === tab.href
    return prefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    )
  }

  const onHome = pathname === '/'
  const onSamenStark = pathname === '/samen-stark'
  const resolvedCtaLabel = onSamenStark ? 'Kies je les' : ctaLabel
  const resolvedCtaHref = onSamenStark ? BOOKINGS_URL : ctaHref
  const kennismakingCta = !onSamenStark && resolvedCtaLabel === CTA_KENNISMAKING_LABEL
  const routeBack =
    pathname === '/drop-in'
      ? { href: '/trainen', label: 'Trainen' }
      : pathname.startsWith('/zakelijk/') && pathname !== '/zakelijk'
        ? { href: '/zakelijk', label: 'Zakelijk' }
        : null
  const resolvedBackHref = routeBack?.href ?? backHref
  const resolvedBackLabel = routeBack?.label ?? backLabel
  const resolvedHideCta =
    hideCta || pathname === '/kennismaken' || pathname === '/drop-in' || pathname === '/privacy' || pathname === '/voorwaarden'
  const showBack = pathname !== resolvedBackHref

  function closeMenuIfHere(href: string) {
    const path = href.split(/[?#]/)[0]
    if (pathname === path) setOpen(false)
  }

  const mobileMenu =
    open && mounted
      ? createPortal(
          <nav
            className={`${styles.mobileMenu}${compact ? ` ${styles.mobileMenuCompact}` : ''}`}
            aria-label="Mobiel menu"
          >
            <div className={styles.mobileMenuLinks}>
              {showBack ? (
                <a href={resolvedBackHref} className={styles.mobileNavBack} onClick={() => closeMenuIfHere(resolvedBackHref)}>
                  <span aria-hidden>←</span> {resolvedBackLabel}
                </a>
              ) : null}
              {NAV_TABS.map((tab) => {
                const active = isTabActive(tab)
                return (
                  <a
                    key={tab.id}
                    href={tab.href}
                    className={active ? styles.mobileTabActive : undefined}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => closeMenuIfHere(tab.href)}
                  >
                    {tab.label}
                  </a>
                )
              })}
            </div>
            {resolvedHideCta ? null : (
              <div className={styles.mobileMenuFoot}>
                <a href={resolvedCtaHref} className={`${styles.mobileCta} ${STARK_CTA} ${STARK_CTA_PRIMARY}`} onClick={() => closeMenuIfHere(resolvedCtaHref)}>
                  {resolvedCtaLabel}
                </a>
              </div>
            )}
          </nav>,
          document.body,
        )
      : null

  return (
    <>
      <header
        className={`${styles.nav} ${align === 'start' ? styles.navAlignStart : ''} ${deep ? styles.navDeep : ''} ${open ? styles.navMenuOpen : ''} ${variant === 'light' ? styles.navLight : ''} ${heroBar ? styles.navHeroBar : ''} ${centerCta ? styles.navCenterCta : ''} ${scrolled ? 'scrolled' : ''} ${solid ? styles.solid : ''}`}
      >
        <a
          href="/"
          className={styles.home}
          aria-label="STARK! Hardenberg, naar de homepage"
          aria-current={onHome ? 'page' : undefined}
        >
          <img
            src={variant === 'light' ? '/images/stark-logo-zwart.png' : '/images/stark-logo-wit.png'}
            alt="STARK! Hardenberg"
            className={styles.logo}
          />
        </a>

        <div className={styles.right}>
          {!compact ? (
            <>
              {!hideTabs ? (
                <nav className={styles.tabBar} aria-label="Hoofdmenu">
                  <ul className={styles.tabList}>
                    {NAV_TABS.map((tab) => {
                      const active = isTabActive(tab)
                      return (
                        <li key={tab.id} className={active ? styles.tabItemActive : styles.tabItem}>
                          <a
                            href={tab.href}
                            className={styles.tabLink}
                            aria-current={active ? 'page' : undefined}
                          >
                            {tab.label}
                          </a>
                        </li>
                      )
                    })}
                  </ul>
                </nav>
              ) : null}

              {resolvedHideCta ? null : (
                <a
                  href={resolvedCtaHref}
                  className={`${styles.cta} ${STARK_CTA} ${STARK_CTA_NAV} ${STARK_CTA_PRIMARY}`}
                  aria-label={kennismakingCta ? 'Plan kennismaking' : undefined}
                >
                  {kennismakingCta ? (
                    <>
                      <span className={styles.ctaLong}>{resolvedCtaLabel}</span>
                      <span className={styles.ctaShort}>Kennismaken</span>
                    </>
                  ) : (
                    resolvedCtaLabel
                  )}
                </a>
              )}
            </>
          ) : null}

          {!hideBurger ? (
            <button
              className={`${styles.menuText}${compact ? ` ${styles.menuTextAlways}` : ''}`}
              aria-label={open ? 'Menu sluiten' : 'Menu openen'}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              type="button"
            >
              {open ? 'Sluiten' : 'Menu'}
            </button>
          ) : null}
        </div>
      </header>
      {mobileMenu}
    </>
  )
}
