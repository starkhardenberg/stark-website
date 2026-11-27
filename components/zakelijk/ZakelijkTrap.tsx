'use client'

import { useLayoutEffect, useRef } from 'react'
import StarkImage from '@/components/StarkImage'
import StarkArrow from '@/components/icons/StarkArrow'
import { ZAKELIJK_INTRO } from '@/components/zakelijk/zakelijk-landing'
import { zakelijkSoloRoutes } from '@/components/zakelijk/zakelijk-solo-routes'
import styles from './ZakelijkTrap.module.css'

const HEADS = ZAKELIJK_INTRO.closeLine2.split('\n')

const PHOTOS = [
  {
    src: '/images/foto-zakelijk-tegel-ondernemers-sled.jpg',
    alt: 'Een man trekt een slee naar zich toe tijdens de training bij STARK!',
    position: 'center top',
  },
  {
    src: '/images/foto-zakelijk-draagkracht-gesprek.jpg',
    alt: 'Drie mensen in gesprek aan een tafel bij STARK!',
    position: 'center center',
  },
  {
    src: '/images/foto-zakelijk-momentum-wandzit.jpg',
    alt: 'Een groep in een wandzit tegen de muur bij STARK!',
    position: 'center center',
  },
] as const

function pastBij(menu: { label: string; text?: string }[] | undefined) {
  return menu?.find((row) => row.label === 'Past bij jou als')?.text ?? ''
}

export default function ZakelijkTrap() {
  const rootRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const ringRefs = useRef<Array<HTMLSpanElement | null>>([])
  const dotRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    const svg = svgRef.current
    const path = pathRef.current
    const dot = dotRef.current
    if (!root || !svg || !path || !dot) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let length = 0
    let frame = 0

    const point = (el: HTMLElement) => {
      const box = root.getBoundingClientRect()
      const mark = el.getBoundingClientRect()
      return {
        x: mark.left + mark.width / 2 - box.left,
        y: mark.top + mark.height / 2 - box.top,
      }
    }

    const paint = () => {
      if (!length) return
      if (reduced.matches) {
        path.style.strokeDashoffset = '0'
        return
      }
      const box = root.getBoundingClientRect()
      const start = window.innerHeight * 0.78
      const progress = (start - box.top) / (box.height * 0.9)
      const p = Math.min(1, Math.max(0, progress))
      path.style.strokeDashoffset = String(length * (1 - p))
    }

    const draw = () => {
      const rings = ringRefs.current.filter((el): el is HTMLSpanElement => el !== null)
      if (rings.length !== 3) return
      const box = root.getBoundingClientRect()
      const gutter = 24
      svg.style.top = '0px'
      svg.style.left = `${-gutter}px`
      svg.style.width = `${box.width + gutter}px`
      svg.style.height = `${box.height}px`
      svg.setAttribute('viewBox', `0 0 ${box.width + gutter} ${box.height}`)
      const shift = (spot: { x: number; y: number }) => ({ x: spot.x + gutter, y: spot.y })
      const [a, b, c] = rings.map((el) => shift(point(el)))
      const end = shift(point(dot))
      path.setAttribute(
        'd',
        [
          `M ${a.x} ${a.y}`,
          `L ${a.x} ${b.y}`,
          `L ${b.x} ${b.y}`,
          `L ${b.x} ${c.y}`,
          `L ${c.x} ${c.y}`,
          `L ${end.x} ${end.y}`,
        ].join(' '),
      )
      length = path.getTotalLength()
      path.style.strokeDasharray = `${length}`
      paint()
    }

    draw()
    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        paint()
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', draw)
    const observer = new ResizeObserver(draw)
    observer.observe(root)
    reduced.addEventListener('change', paint)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', draw)
      observer.disconnect()
      reduced.removeEventListener('change', paint)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className={styles.trap} ref={rootRef}>
      <svg ref={svgRef} className={styles.rail} aria-hidden="true">
        <path ref={pathRef} className={styles.railPath} />
      </svg>

      <header className={styles.head}>
        <h2 className={styles.blockTitle}>{ZAKELIJK_INTRO.closeLine1}</h2>
        <p className={styles.lead}>{ZAKELIJK_INTRO.routesLead.join(' ')}</p>
      </header>

      <ol className={styles.steps}>
        {zakelijkSoloRoutes.map((track, index) => {
          const photo = PHOTOS[index]
          const sub = track.mediaSubLabel ?? ''
          const split = sub.indexOf('1-op-1')
          return (
            <li key={track.id} className={[styles.step, index === 1 ? styles.step1 : '', index === 2 ? styles.step2 : ''].filter(Boolean).join(' ')}>
              <div className={styles.stepBody}>
                <h3 className={styles.stepTitle}>
                  <span
                    className={styles.ring}
                    ref={(el) => {
                      ringRefs.current[index] = el
                    }}
                    aria-hidden="true"
                  />
                  {HEADS[index]}
                </h3>
                <div className={styles.row}>
                  <div className={styles.photo}>
                    <StarkImage
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(min-width: 768px) 42vw, 100vw"
                      className={styles.photoImg}
                      style={{ objectPosition: photo.position }}
                    />
                  </div>
                  <div className={styles.copy}>
                    <p className={styles.name}>
                      <span className={styles.namePart}>
                        {track.mediaLabel}
                        {' ·'}
                      </span>{' '}
                      <span className={styles.namePart}>
                        {split >= 0 ? (
                          <>
                            {sub.slice(0, split)}
                            <span className={styles.keep}>1&#8209;op&#8209;1</span>
                          </>
                        ) : (
                          sub
                        )}
                      </span>
                    </p>
                    <p className={styles.label}>
                      {track.eyebrow}
                      {track.id === 'momentum-at-werk' ? (
                        <span className={styles.badge}>Los te boeken</span>
                      ) : null}
                    </p>
                    <p className={styles.fit}>{pastBij(track.menu)}</p>
                    <a className={styles.more} href={track.readMoreHref}>
                      {track.readMoreLabel}
                      <StarkArrow className={styles.moreArrow} />
                    </a>
                  </div>
                </div>
              </div>
            </li>
          )
        })}
      </ol>

      <div className={styles.tail} aria-hidden="true">
        <span className={styles.mark} ref={dotRef}>
          <span className={styles.dot} />
        </span>
      </div>
    </div>
  )
}
