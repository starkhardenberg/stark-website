'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import styles from './IntroHeading.module.css'

const WORD = 'opstaan.'

function fitLetterSpacing(heading: HTMLHeadingElement, word: HTMLSpanElement) {
  const letters = [...word.children] as HTMLElement[]
  if (!letters.length) return
  const computed = getComputedStyle(heading)
  const hidden = 'position:absolute;visibility:hidden;white-space:nowrap;pointer-events:none'
  const probe = document.createElement('span')
  probe.textContent = WORD
  probe.style.cssText = hidden
  probe.style.font = computed.font
  probe.style.letterSpacing = computed.letterSpacing
  probe.style.textTransform = computed.textTransform
  const holder = document.createElement('span')
  holder.style.cssText = hidden
  holder.style.font = computed.font
  holder.style.letterSpacing = computed.letterSpacing
  holder.style.textTransform = computed.textTransform
  letters.forEach((letter) => {
    const clone = document.createElement('span')
    clone.textContent = letter.textContent
    clone.style.display = 'inline-block'
    holder.appendChild(clone)
  })
  heading.append(probe, holder)
  const node = probe.firstChild
  if (!node) {
    probe.remove()
    holder.remove()
    return
  }
  const carets: number[] = []
  for (let index = 0; index <= letters.length; index += 1) {
    const range = document.createRange()
    range.setStart(node, index)
    range.setEnd(node, index)
    carets.push(range.getBoundingClientRect().left)
  }
  const widths = [...holder.children].map((clone) => clone.getBoundingClientRect().width)
  probe.remove()
  holder.remove()
  letters.forEach((letter, index) => {
    if (index === letters.length - 1) {
      letter.style.marginRight = ''
      return
    }
    letter.style.marginRight = `${carets[index + 1] - carets[index] - widths[index]}px`
  })
}

export default function IntroHeading() {
  const ref = useRef<HTMLHeadingElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const [phase, setPhase] = useState<'rest' | 'armed' | 'play'>('rest')

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setPhase((current) => (current === 'play' ? current : 'armed'))
  }, [])

  useLayoutEffect(() => {
    const heading = ref.current
    const word = wordRef.current
    if (!heading || !word) return
    const fit = () => fitLetterSpacing(heading, word)
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(heading)
    let cancel = false
    document.fonts.ready.then(() => {
      if (!cancel) fit()
    })
    return () => {
      cancel = true
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const node = ref.current
    if (!node) return
    let played = false
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || played) return
        played = true
        setPhase('play')
        observer.disconnect()
      },
      { rootMargin: '0px 0px -45% 0px', threshold: 0.5 },
    )
    observer.observe(node)
    return () => {
      played = true
      observer.disconnect()
    }
  }, [])

  return (
    <h2
      ref={ref}
      className={`${styles.title} ${styles[phase]}`}
      aria-label="Iedereen valt weleens. Wij trainen het opstaan."
    >
      <span className={styles.line}>
        Iedereen <span className={styles.valt}>valt</span> weleens.
      </span>
      <span className={styles.line}>
        Wij trainen het{' '}
        <span ref={wordRef} className={styles.word} aria-hidden="true">
          {WORD.split('').map((char, index) => (
            <span
              key={`${char}-${index}`}
              className={styles.letter}
              style={{ animationDelay: `${1.2 + index * 0.12}s` }}
            >
              {char}
            </span>
          ))}
        </span>
      </span>
    </h2>
  )
}
