'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { whatsappDeepLink, whatsappUrl, PHONE_CALL } from '@/lib/contact'
import styles from './HomeNotes.module.css'

type NotePart = {
  text: string
  href?: string
}

type Note = {
  id: string
  front: string
  lead: string
  parts: NotePart[]
}

const NOTES: Note[] = [
  {
    id: 'school',
    front: 'Ik wil sterker worden, maar een sportschool is niks voor mij.',
    lead: 'Dan zit je hier goed.',
    parts: [
      { text: 'Je traint in een ' },
      { text: 'kleine groep', href: '/trainen' },
      { text: ', met een coach naast je en mensen die je naam kennen.' },
    ],
  },
  {
    id: 'afhaken',
    front: 'Ik begin steeds en haak dan weer af.',
    lead: 'Dat kennen we.',
    parts: [
      { text: 'Daarom staat er ' },
      { text: 'elke training een coach naast je', href: '/trainen' },
      { text: ', en checken we regelmatig bij je in.' },
    ],
  },
  {
    id: 'zilver',
    front: 'Ik was vroeger jong. Nu wil ik sterk oud worden.',
    lead: 'Wij ook.',
    parts: [
      { text: 'Bij ' },
      { text: 'ZilverFitness', href: '/trainen#zilverfitness' },
      { text: ' werk je met leeftijdsgenoten aan kracht, balans en mobiliteit, op jouw niveau.' },
    ],
  },
  {
    id: 'kind',
    front: 'Mijn kind wil graag bewegen. Het liefst op een plek waar elk kind gezien wordt.',
    lead: 'Die plek is hier.',
    parts: [
      { text: 'Kids vanaf vijf jaar en teens', href: '/trainen#kids-teens' },
      { text: ' trainen in hun eigen kleine groep, met een coach die elk kind ziet.' },
    ],
  },
  {
    id: 'kop',
    front: 'Ik weet wat ik wil, maar het komt er niet van.',
    lead: 'Dan gaat het om je kop.',
    parts: [
      { text: 'In ' },
      { text: 'coaching', href: '/coaching' },
      { text: ' zie je waar je jezelf in de weg zit. Zo leer je het te doen. En te blijven doen.' },
    ],
  },
  {
    id: 'bedrijf',
    front: 'Mijn bedrijf draait, maar het kan beter.',
    lead: 'Dat begint bij hoe het geleid wordt.',
    parts: [
      { text: 'We werken met ' },
      { text: 'leiders, hun teams en de mensen op de vloer', href: '/zakelijk' },
      { text: '.' },
    ],
  },
]

const CLOSER_MESSAGE = 'Hoi Yvonne, ik weet nog niet wat bij me past. Kunnen we kennismaken?'

function messageFor(front: string) {
  const sentence = front.charAt(0).toLocaleLowerCase('nl-NL') + front.slice(1)
  return `Hoi Yvonne, ${sentence} Kunnen we kennismaken?`
}

function openWhatsApp(event: { preventDefault: () => void }, text: string) {
  if (!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) return
  event.preventDefault()
  window.location.href = whatsappDeepLink(text)
}

type Turn = 'open' | 'close' | 'drop'

const TURN_MS: Record<Turn, number> = {
  open: 1.3,
  close: 1.04,
  drop: 0.5,
}

function motionOff() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function HomeNotes() {
  const [openId, setOpenId] = useState<string | null>(null)
  const [turning, setTurning] = useState<Record<string, Turn>>({})
  const fronts = useRef<Record<string, HTMLButtonElement | null>>({})
  const backs = useRef<Record<string, HTMLButtonElement | null>>({})
  const focusTarget = useRef<{ kind: 'back' | 'front'; id: string } | null>(null)

  useEffect(() => {
    const target = focusTarget.current
    if (!target) return
    focusTarget.current = null
    const node = target.kind === 'back' ? backs.current[target.id] : fronts.current[target.id]
    node?.focus()
  }, [openId])

  function open(id: string) {
    focusTarget.current = { kind: 'back', id }
    const previous = openId
    setOpenId(id)
    if (motionOff()) return
    setTurning((current) => {
      const next = { ...current, [id]: 'open' as const }
      if (previous && previous !== id) next[previous] = 'drop'
      return next
    })
  }

  function close(id: string) {
    focusTarget.current = { kind: 'front', id }
    setOpenId(null)
    if (motionOff()) return
    setTurning((current) => ({ ...current, [id]: 'close' }))
  }

  function settle(id: string, event: { target: EventTarget; currentTarget: EventTarget; elapsedTime: number }) {
    if (event.target !== event.currentTarget) return
    setTurning((current) => {
      const kind = current[id]
      if (!kind || Math.abs(event.elapsedTime - TURN_MS[kind]) > 0.25) return current
      const next = { ...current }
      delete next[id]
      return next
    })
  }

  return (
    <section className={styles.section} aria-labelledby="home-notes-title">
      <div className={styles.inner}>
        <h2 id="home-notes-title" className={styles.title}>
          Wat speelt er bij jou?
        </h2>
        <p className={`starkSectionMeta ${styles.label}`}>Welke herken jij?</p>

        <div className={styles.row}>
          {NOTES.map((note) => {
            const openNote = openId === note.id
            const text = messageFor(note.front)
            return (
              <article
                key={note.id}
                className={[
                  styles.card,
                  openNote ? styles.flipped : '',
                  turning[note.id] === 'open' ? styles.turnOpen : '',
                  turning[note.id] === 'close' ? styles.turnClose : '',
                  turning[note.id] === 'drop' ? styles.turnDrop : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <div className={styles.innerCard} onAnimationEnd={(event) => settle(note.id, event)}>
                  <button
                    type="button"
                    className={styles.front}
                    ref={(node) => {
                      fronts.current[note.id] = node
                      node?.toggleAttribute('inert', openNote)
                    }}
                    aria-expanded={openNote}
                    onClick={() => open(note.id)}
                  >
                    <span className={styles.frontText}>{note.front}</span>
                    <span className={styles.flipHint}>
                      Draai om
                      <svg className={styles.flipArrow} viewBox="0 0 24 24" aria-hidden>
                        <path d="M19.2 12a7.2 7.2 0 1 1-2.1-5.1" />
                        <path d="M19.2 4.6v4.6h-4.6" />
                      </svg>
                    </span>
                  </button>
                  <div
                    className={styles.back}
                    ref={(node) => {
                      node?.toggleAttribute('inert', !openNote)
                    }}
                    aria-hidden={openNote ? undefined : true}
                  >
                    <p className={styles.lead}>{note.lead}</p>
                    <p className={styles.answer}>
                      {note.parts.map((part) =>
                        part.href ? (
                          <Link key={part.href} href={part.href} className={styles.inlineLink}>
                            {part.text}
                          </Link>
                        ) : (
                          part.text
                        ),
                      )}
                    </p>
                    <a
                      className={styles.app}
                      href={whatsappUrl(text)}
                      onClick={(event) => openWhatsApp(event, text)}
                    >
                      Stuur een appje →
                    </a>
                    <span className={styles.flipBack}>
                      Draai terug
                      <svg className={`${styles.flipArrow} ${styles.flipArrowBack}`} viewBox="0 0 24 24" aria-hidden>
                        <path d="M19.2 12a7.2 7.2 0 1 1-2.1-5.1" />
                        <path d="M19.2 4.6v4.6h-4.6" />
                      </svg>
                    </span>
                    <button
                      type="button"
                      className={styles.backClose}
                      aria-label="Draai het briefje terug"
                      ref={(node) => {
                        backs.current[note.id] = node
                      }}
                      onClick={() => close(note.id)}
                    />
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        <div className={styles.close}>
          <p className={styles.closeLine}>
            <span className={styles.closeLead}>Geen idee?</span>
            Mooi, dan hebben we iets om over te praten.
          </p>
          <div className={styles.closeActions}>
            <a
              className={styles.closeWhatsapp}
              href={whatsappUrl(CLOSER_MESSAGE)}
              onClick={(event) => openWhatsApp(event, CLOSER_MESSAGE)}
            >
              Stuur een appje <span aria-hidden>→</span>
            </a>
            <a className={styles.closeCall} href={PHONE_CALL.tel}>
              Bel {PHONE_CALL.display}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
