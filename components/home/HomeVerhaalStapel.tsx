'use client'

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import Link from 'next/link'
import StarkImage from '@/components/StarkImage'
import { STARK_CTA, STARK_CTA_PRIMARY } from '@/lib/stark-cta'
import styles from './HomeVerhaalStapel.module.css'

export type StapelKaart = {
  slug: string
  href: string
  naam: string
  quote: string
  foto: string
  label: string
  alt: string
}

const WEG_MS = 220

function wrap(index: number, lengte: number) {
  return ((index % lengte) + lengte) % lengte
}

export default function HomeVerhaalStapel({ kaarten }: { kaarten: StapelKaart[] }) {
  const lengte = kaarten.length
  const [index, setIndex] = useState(0)
  const [fase, setFase] = useState<'rust' | 'wacht' | 'gooi' | 'klaar'>('rust')
  const [weg, setWeg] = useState<0 | 1 | -1>(0)
  const stageRef = useRef<HTMLDivElement>(null)
  const gespeeld = useRef(false)
  const veeg = useRef<{ x: number; y: number } | null>(null)
  const gesleept = useRef(false)
  const timer = useRef<number | null>(null)

  const boven = kaarten[index]
  const randA = kaarten[wrap(index + 1, lengte)]
  const randB = kaarten[wrap(index + 2, lengte)]

  useEffect(() => {
    const stage = stageRef.current
    if (!stage || lengte === 0) return
    const minder = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (minder) {
      setFase('klaar')
      return
    }

    setFase('wacht')
    const observer = new IntersectionObserver(
      (entries) => {
        const zichtbaar = entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.5)
        if (!zichtbaar || gespeeld.current) return
        gespeeld.current = true
        setFase('gooi')
        window.setTimeout(() => setFase('klaar'), 1800)
        observer.disconnect()
      },
      { threshold: 0.5 },
    )
    observer.observe(stage)
    return () => observer.disconnect()
  }, [lengte])

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [])

  function ga(richting: 1 | -1) {
    if (lengte < 2 || weg !== 0) return
    const minder = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (minder) {
      setIndex((huidig) => wrap(huidig + richting, lengte))
      return
    }
    setWeg(richting)
    timer.current = window.setTimeout(() => {
      setIndex((huidig) => wrap(huidig + richting, lengte))
      setWeg(0)
    }, WEG_MS)
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    veeg.current = { x: event.clientX, y: event.clientY }
    gesleept.current = false
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!veeg.current) return
    const dx = event.clientX - veeg.current.x
    const dy = event.clientY - veeg.current.y
    veeg.current = null
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return
    gesleept.current = true
    ga(dx < 0 ? 1 : -1)
  }

  function onKaartKlik(event: MouseEvent<HTMLAnchorElement>) {
    if (!gesleept.current) return
    event.preventDefault()
    gesleept.current = false
  }

  if (!boven) return null

  const stapelClass = [
    styles.stapel,
    fase === 'wacht' ? styles.wacht : '',
    fase === 'gooi' ? styles.gooi : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={styles.blok} data-stapel="">
      <div
        ref={stageRef}
        className={styles.stage}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        <div className={stapelClass}>
          <RandKaart kaart={randB} kant="links" volgorde={1} />
          <RandKaart kaart={randA} kant="rechts" volgorde={2} />
          <Link
            href={boven.href}
            className={`${styles.kaart} ${styles.boven} ${weg === 1 ? styles.wegRechts : ''} ${weg === -1 ? styles.wegLinks : ''}`}
            style={{ '--gooi-delay': '1.1s', '--van-x': '-150px' } as CSSProperties}
            onClick={onKaartKlik}
          >
            <KaartInhoud kaart={boven} live />
          </Link>
        </div>
      </div>

      <div className={styles.nav}>
        <button type="button" className={styles.pijl} aria-label="Vorig verhaal" onClick={() => ga(-1)}>
          <span aria-hidden="true">←</span>
        </button>
        <p className={styles.teller}>
          {index + 1} / {lengte}
        </p>
        <button type="button" className={styles.pijl} aria-label="Volgend verhaal" onClick={() => ga(1)}>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <Link href={boven.href} className={`${styles.verhaalKnop} ${STARK_CTA} ${STARK_CTA_PRIMARY}`}>
        Lees het verhaal van {boven.naam} <span aria-hidden="true">→</span>
      </Link>

      <Link href="/verhalen" className={styles.alle}>
        Alle starke verhalen
        <span className={styles.allePijl} aria-hidden="true">
          →
        </span>
      </Link>
    </div>
  )
}

function RandKaart({
  kaart,
  kant,
  volgorde,
}: {
  kaart: StapelKaart
  kant: 'links' | 'rechts'
  volgorde: 1 | 2
}) {
  return (
    <div
      className={`${styles.kaart} ${styles.rand} ${kant === 'links' ? styles.randLinks : styles.randRechts}`}
      style={
        {
          '--gooi-delay': volgorde === 1 ? '0s' : '0.55s',
          '--van-x': kant === 'links' ? '-150px' : '150px',
        } as CSSProperties
      }
      aria-hidden="true"
    >
      <KaartInhoud kaart={kaart} alleenFoto />
    </div>
  )
}

function KaartInhoud({
  kaart,
  live = false,
  alleenFoto = false,
}: {
  kaart: StapelKaart
  live?: boolean
  alleenFoto?: boolean
}) {
  return (
    <>
      <span className={styles.foto}>
        <StarkImage src={kaart.foto} alt={kaart.alt} fill sizes="(min-width: 1024px) 320px, 250px" />
      </span>
      {alleenFoto ? (
        <span className={styles.tekst} />
      ) : (
        <span className={styles.tekst} aria-live={live ? 'polite' : undefined}>
          <span className={styles.quote}>{kaart.quote}</span>
          <span className={styles.label}>{kaart.label}</span>
        </span>
      )}
    </>
  )
}
