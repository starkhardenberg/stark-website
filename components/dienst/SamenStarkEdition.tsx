'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { amsterdamTodayIso } from '@/content/momentum-startdata'
import {
  BOOKINGS_URL,
  SAMEN_STARK_FALLBACK,
  nextSamenStarkEdition,
  type SamenStarkEdition,
} from '@/content/samen-stark'
import { STARK_CTA, STARK_CTA_PRIMARY } from '@/lib/stark-cta'
import styles from './DienstPage.module.css'
import local from './SamenStarkPage.module.css'

const EditionContext = createContext<SamenStarkEdition | null | undefined>(undefined)

function useEdition() {
  const edition = useContext(EditionContext)
  if (edition === undefined) throw new Error('SamenStarkEdition ontbreekt')
  return edition
}

function sameEdition(a: SamenStarkEdition | null, b: SamenStarkEdition | null) {
  return JSON.stringify(a) === JSON.stringify(b)
}

export function SamenStarkEditionProvider({
  initial,
  previewToday,
  children,
}: {
  initial: SamenStarkEdition | null
  previewToday?: string
  children: ReactNode
}) {
  const [edition, setEdition] = useState(initial)

  useEffect(() => {
    const next = nextSamenStarkEdition(previewToday ?? amsterdamTodayIso())
    setEdition((current) => (sameEdition(current, next) ? current : next))
  }, [previewToday])

  return <EditionContext.Provider value={edition}>{children}</EditionContext.Provider>
}

function Signup({ className = '' }: { className?: string }) {
  return (
    <a href={BOOKINGS_URL} className={`${styles.button} ${STARK_CTA} ${STARK_CTA_PRIMARY} ${className}`}>
      Kies je les
    </a>
  )
}

export function SamenStarkHeroWhen() {
  const edition = useEdition()
  return (
    <div className={local.meta}>
      {edition ? `${edition.heroWhen} · Hardenberg` : SAMEN_STARK_FALLBACK}
    </div>
  )
}

export function SamenStarkHeroSignup() {
  const edition = useEdition()
  if (!edition) return null
  return (
    <div className={local.heroAction}>
      <Signup />
    </div>
  )
}

export function SamenStarkStepChoice({ text }: { text: string }) {
  const edition = useEdition()
  return (
    <>
      {edition ? edition.stepChoice : `${SAMEN_STARK_FALLBACK}.`} {text}
    </>
  )
}

export function SamenStarkWhenList() {
  const edition = useEdition()
  if (!edition) return <li>{SAMEN_STARK_FALLBACK}</li>
  return (
    <>
      <li>{edition.when1}</li>
      <li>{edition.when2}</li>
    </>
  )
}

export function SamenStarkCloseSignup() {
  const edition = useEdition()
  if (!edition) return null
  return <Signup className={`${styles.buttonTiles} ${styles.buttonWide}`} />
}
