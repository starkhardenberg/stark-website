'use client'

import StarkImage from '@/components/StarkImage'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import type { MenuLink } from '@/components/landing/LandingServiceCard'
import type { AanbodTrack } from './aanbod-tracks'
import StarkArrow from '@/components/icons/StarkArrow'
import { useTrainenRoosterOptional } from '@/components/trainen/TrainenRoosterContext'
import MomentumStartdata from '@/components/MomentumStartdata'
import styles from './AanbodFeatureCard.module.css'

function isMenuLink(part: string | MenuLink): part is MenuLink {
  return typeof part !== 'string'
}

function TileTitle({ text }: { text: string }) {
  const at = text.indexOf(' & ')
  if (at >= 0) {
    return (
      <>
        <span className={styles.mediaLabelLine}>
          {text.slice(0, at)}
          {' &'}
        </span>{' '}
        <span className={styles.mediaLabelLine}>{text.slice(at + 3)}</span>
      </>
    )
  }
  const lv = text.search(/lv/i)
  if (lv < 0) return text
  return (
    <>
      {text.slice(0, lv + 1)}
      <span className={styles.kernV}>{text[lv + 1]}</span>
      {text.slice(lv + 2)}
    </>
  )
}

type AanbodFeatureCardProps = {
  track: AanbodTrack
  /** Lange naam op een smalle tegel. De letter wordt kleiner zodat het woord heel blijft. */
  fitTitle?: boolean
  /** Zelfde tegel, op een crème sectie. De lichte rand van de andere pagina's verdwijnt daar. */
  onLight?: boolean
}

export default function AanbodFeatureCard({ track, fitTitle = false, onLight = false }: AanbodFeatureCardProps) {
  const rooster = useTrainenRoosterOptional()
  const mediaLabel =
    track.mediaLabel ?? track.cat.toUpperCase()
  const paragraphs = (track.desc ?? '')
    .split(/\n\n/)
    .map((s) => s.trim())
    .filter(Boolean)
  const landingHref = track.readMoreHref
  const hasMenu = Boolean(track.menu?.length)

  const imageStyle: CSSProperties = {}
  if (track.photoObjectPosition) imageStyle.objectPosition = track.photoObjectPosition
  if (track.photoScale) {
    imageStyle.transform = `scale(${track.photoScale})`
    imageStyle.transformOrigin = track.photoScaleOrigin ?? 'center'
  }

  const moreLabel = track.readMoreLabel ?? 'Lees meer'
  const tileTitle = track.mediaSubLabel || track.panelTitle || track.cat
  const tileName = `${tileTitle}, ${moreLabel}`

  return (
    <article
      id={track.id}
      className={`${styles.card} ${track.light ? styles.cardLight : ''}${
        track.businessContext ? ` ${styles.cardBusinessContext}` : ''
      }${landingHref ? ` ${styles.cardLinked}` : ` ${styles.cardStatic}`}${
        fitTitle ? ` ${styles.cardFitTitle}` : ''
      }${onLight ? ` ${styles.cardOnLight}` : ''}`}
    >
      {landingHref ? (
        <Link href={landingHref} className={styles.cardLink}>
          <span className={styles.cardLinkText}>{tileName}</span>
        </Link>
      ) : null}
      <div className={styles.media}>
        <StarkImage
          src={`/images/${track.photo}`}
          alt={track.photoAlt}
          fill
          hoverColor={track.photoHoverColor ?? Boolean(landingHref)}
          className={styles.image}
          sizes="(min-width: 900px) 33vw, 100vw"
          style={Object.keys(imageStyle).length ? imageStyle : undefined}
        />
        <div className={styles.mediaLabelBlock}>
          <span className={styles.mediaLabel}>
            <TileTitle text={mediaLabel} />
          </span>
          {track.mediaSubLabel ? (
            <span
              className={`${styles.mediaSubLabel}${
                track.businessContext ? ` ${styles.mediaSubLabelAccent}` : ''
              }`}
            >
              {track.mediaSubLabel}
            </span>
          ) : null}
        </div>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelInner}>
          <div className={styles.panelContent}>
            {hasMenu ? (
              <>
                {track.eyebrow ? (
                  <span
                    className={`${styles.eyebrow}${
                      track.businessContext ? ` ${styles.eyebrowNeutral}` : ''
                    }`}
                  >
                    {track.eyebrow.includes(' · ') ? (
                      <>
                        {track.eyebrow.slice(0, track.eyebrow.indexOf(' · '))}
                        {' · '}
                        <span className={styles.eyebrowTail}>
                          {track.eyebrow.slice(track.eyebrow.indexOf(' · ') + 3)}
                        </span>
                      </>
                    ) : (
                      track.eyebrow
                    )}
                  </span>
                ) : null}
                {track.panelTitle ? (
                  <h3 className={styles.panelTitle}>{track.panelTitle}</h3>
                ) : null}
                <dl className={styles.menuList}>
                  {track.menu!.map((row) => (
                    <div key={row.label} className={styles.menuRow}>
                      <dt>{row.label}</dt>
                      <dd>
                        {row.bullets ? (
                          <ul className={styles.menuBullets}>
                            {row.bullets.map((bullet) => (
                              <li key={bullet}>{bullet}</li>
                            ))}
                          </ul>
                        ) : row.parts ? (
                          row.parts.map((part, i) =>
                            isMenuLink(part) ? (
                              part.external ? (
                                <a
                                  key={i}
                                  href={part.href}
                                  className={styles.menuInlineLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {part.label}
                                </a>
                              ) : (
                                <Link
                                  key={i}
                                  href={part.href}
                                  className={styles.menuInlineLink}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {part.label}
                                </Link>
                              )
                            ) : (
                              <span key={i}>{part}</span>
                            ),
                          )
                        ) : row.momentumStart === 'next' ? (
                          <>
                            Plan een kennismaking. Start: <MomentumStartdata variant="next" />
                          </>
                        ) : (
                          <>
                            {row.text
                              ? row.text.split('\n').map((line, lineIndex) => (
                                  <span key={lineIndex}>
                                    {lineIndex > 0 ? <br /> : null}
                                    {line}
                                  </span>
                                ))
                              : null}
                            {row.link ? (
                              <>
                                {row.text ? ' ' : null}
                                <a
                                  href={row.link.href}
                                  className={styles.menuInlineLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {row.link.label}
                                </a>
                              </>
                            ) : null}
                          </>
                        )}
                      </dd>
                    </div>
                  ))}
                  {track.roosterLinks && rooster ? (
                    <div className={styles.menuRow}>
                      <dt>Rooster</dt>
                      <dd>
                        {track.roosterLinks.map((item, index) => (
                          <span key={item.groupId}>
                            {index > 0 ? ' · ' : null}
                            <button
                              type="button"
                              className={styles.menuInlineLink}
                              onClick={(event) => {
                                event.preventDefault()
                                event.stopPropagation()
                                rooster.openRooster(item.groupId)
                              }}
                            >
                              {item.label}
                            </button>
                          </span>
                        ))}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </>
            ) : (
              <div className={styles.body}>
                {paragraphs.map((text, i) => (
                  <p key={i} className={styles.paragraph}>
                    {text}
                  </p>
                ))}
              </div>
            )}
            {track.readMoreHref ? (
              <Link href={track.readMoreHref} className={styles.readMore} tabIndex={-1} aria-hidden="true">
                {moreLabel}
                <StarkArrow className={styles.readMoreArrow} />
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  )
}
