import type { CSSProperties, ReactNode } from 'react'
import Link from 'next/link'
import HandScript from '@/components/home/HandScript'
import StarkImage from '@/components/StarkImage'
import { bestaandBeeld, getZichtbareVerhalen, voornaamVan, type Verhaal } from '@/lib/verhalen'
import styles from './HomeKoffietafel.module.css'

const PLEKKEN = [
  { id: 'links', turn: -9, className: styles.backLeft },
  { id: 'rechts', turn: 6, className: styles.backRight },
  { id: 'voor', turn: -2, className: styles.front },
] as const

function keepOneOnOne(text: string): ReactNode {
  if (!text.includes('1-op-1')) return text
  const parts = text.split('1-op-1')
  return parts.flatMap((part, index) =>
    index === 0
      ? [part]
      : [
          <span key={index} className={styles.keep}>
            1&#8209;op&#8209;1
          </span>,
          part,
        ],
  )
}

/** Drie nieuwste, zonder dezelfde foto twee keer in de stapel. */
function stapelVan(verhalen: Verhaal[]) {
  const gekozen: Verhaal[] = []
  const fotos = new Set<string>()
  for (const verhaal of verhalen) {
    if (fotos.has(verhaal.foto)) continue
    fotos.add(verhaal.foto)
    gekozen.push(verhaal)
    if (gekozen.length === 3) break
  }
  return gekozen
}

function Polaroid({ verhaal, turn, className }: { verhaal: Verhaal | undefined; turn: number; className: string }) {
  const style = { '--turn': `${turn}deg` } as CSSProperties
  const frame = (
    <span className={styles.card}>
      <span className={styles.photo}>
        {verhaal ? (
          <StarkImage src={verhaal.foto} alt="" fill hoverColor sizes="(min-width: 1024px) 370px, 256px" />
        ) : null}
      </span>
      {verhaal ? (
        <span className={styles.caption}>
          {voornaamVan(verhaal.verteller)} · {keepOneOnOne(verhaal.programma)}
        </span>
      ) : null}
    </span>
  )

  if (!verhaal) {
    return (
      <div className={`${styles.polaroid} ${className}`} style={style} aria-hidden="true">
        {frame}
      </div>
    )
  }

  return (
    <Link
      href={`/verhalen/${verhaal.slug}`}
      className={`${styles.polaroid} ${styles.polaroidLink} ${className}`}
      style={style}
      data-stark-hover=""
    >
      {frame}
    </Link>
  )
}

export default function HomeKoffietafel() {
  const gekozen = stapelVan(getZichtbareVerhalen())
  const nieuwste = gekozen[0]
  if (!nieuwste) return null

  const perPlek = {
    links: gekozen[1],
    rechts: gekozen[2],
    voor: nieuwste,
  }

  const handschrift = bestaandBeeld(['/images/handschrift-voor-bij-de-koffie.png'])
  const koffie = bestaandBeeld([
    '/images/tekening-koffie-klein.svg',
    '/images/tekening-koffie-klein.png',
    '/images/tekening-koffie-groot.svg',
    '/images/tekening-koffie-groot.png',
  ])

  return (
    <section className={styles.section} aria-labelledby="koffietafel-titel">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h2 id="koffietafel-titel" className={styles.title}>
            Starke
            <span className={styles.titleLine}>verhalen</span>
          </h2>

          {handschrift || koffie ? (
            <div className={styles.marks}>
              {handschrift ? (
                <span className={styles.scriptWrap}>
                  <HandScript
                    src={handschrift}
                    label="voor bij de koffie"
                    width={240}
                    height={52}
                    rotate={-4}
                  />
                </span>
              ) : null}
              {koffie ? <img src={koffie} alt="" className={styles.cup} /> : null}
            </div>
          ) : null}

          <p className={styles.brew}>Schenk een bakkie in. Thee mag ook.</p>
          <p className={styles.body}>
            Leden en bedrijven vertellen wat trainen en coachen bij STARK! oplevert. Onze coaches leggen uit hoe
            het werkt. Elke maand komt er een verhaal bij.
          </p>
          <Link href="/verhalen" className={styles.cta}>
            Lees de starke verhalen <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className={styles.stage}>
          {PLEKKEN.map((plek) => (
            <Polaroid
              key={plek.id}
              verhaal={perPlek[plek.id]}
              turn={plek.turn}
              className={plek.className}
            />
          ))}
          <Link href={`/verhalen/${nieuwste.slug}`} className={styles.note}>
            <span className={styles.tape} aria-hidden="true" />
            <span className={styles.noteQuote}>{nieuwste.uitspraak}</span>
            <span className={styles.noteMore}>
              Lees het verhaal <span aria-hidden="true">→</span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}
