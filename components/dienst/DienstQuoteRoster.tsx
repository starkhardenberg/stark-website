'use client'

import { useRef, useState, type ReactNode } from 'react'
import StarkImage from '@/components/StarkImage'
import { capitalizeQuoteStart } from '@/lib/capitalizeQuoteStart'
import type { PortraitPerson } from '@/components/testimonials/portrait-quotes'
import PortraitTile from '@/components/testimonials/PortraitTile'
import { useQuoteRotation } from '@/components/testimonials/useQuoteRotation'
import tileStyles from '@/components/testimonials/PortraitQuoteStage.module.css'
import styles from './DienstPage.module.css'

export default function DienstQuoteRoster({
  tone,
  people,
  id,
  intro,
  footer,
}: {
  tone: 'light' | 'dark'
  people: readonly PortraitPerson[]
  id?: string
  intro?: ReactNode
  footer?: ReactNode
}) {
  const { active, select, stageProps } = useQuoteRotation(people)
  const [shownId, setShownId] = useState(people[0].id)
  const wantId = useRef(active.id)
  wantId.current = active.id
  const shown = people.find((person) => person.id === shownId) ?? active
  const onLight = tone === 'light'
  const quoted = people.filter((person) => person.text)

  const reveal = (personId: string) => {
    if (wantId.current === personId) setShownId(personId)
  }

  return (
    <section
      id={id}
      className={[styles.proof, onLight ? styles.proofLight : '', intro ? styles.proofEdge : '']
        .filter(Boolean)
        .join(' ')}
      aria-label="Ervaring van een deelnemer"
      {...stageProps}
    >
      {intro}
      <div className={styles.proofGrid}>
        <div className={`${styles.proofPhotoWrap} ${styles.proofPhotoStory}`}>
          <StarkImage
            key={shown.id}
            className={styles.proofPhoto}
            src={shown.image}
            alt=""
            fill
            unaltered
            quality={85}
            sizes="(min-width: 800px) 40vw, 100vw"
            style={{ objectFit: 'cover', objectPosition: shown.imagePosition ?? 'center top' }}
          />
          {active.id !== shown.id ? (
            <StarkImage
              key={active.id}
              className={styles.proofPhoto}
              src={active.image}
              alt=""
              fill
              unaltered
              quality={85}
              loading="eager"
              sizes="(min-width: 800px) 40vw, 100vw"
              onLoad={() => reveal(active.id)}
              style={{
                objectFit: 'cover',
                objectPosition: active.imagePosition ?? 'center top',
                opacity: 0,
              }}
            />
          ) : null}
        </div>
        <div className={styles.proofCopy}>
          <figure className={tileStyles.dienstCopy}>
            <blockquote className={tileStyles.dienstQuote}>
              {quoted.map((person) => {
                const isActive = person.id === shown.id
                const line = person.context ? `${person.name} · ${person.context}` : person.name
                return (
                  <div
                    key={person.id}
                    className={isActive ? `${tileStyles.dienstPair} ${tileStyles.dienstPairOn}` : tileStyles.dienstPair}
                  >
                    <p className={isActive ? undefined : tileStyles.hold} aria-hidden={isActive ? undefined : true}>
                      {capitalizeQuoteStart(person.text)}
                    </p>
                    <span className={isActive ? tileStyles.dienstCite : `${tileStyles.dienstCite} ${tileStyles.hold}`} aria-hidden={isActive ? undefined : true}>
                      {line}
                    </span>
                  </div>
                )
              })}
            </blockquote>
          </figure>
          <ul
            className={`${tileStyles.strip} ${tileStyles.stripInCopy}`}
            style={{ '--portrait-count': people.length } as React.CSSProperties}
          >
            {people.map((person, index) => (
              <li key={person.id}>
                <PortraitTile
                  person={person}
                  index={index}
                  active={person.id === shown.id}
                  onLight={onLight}
                  onSelect={() => select(person.id)}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
      {footer}
    </section>
  )
}
