import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import StarkImage from '@/components/StarkImage'
import StructuredData from '@/components/StructuredData'
import VerhaalTegel from '@/components/verhalen/VerhaalTegel'
import { buildArticleJsonLd } from '@/lib/json-ld'
import type { Inline } from '@/lib/legal-markdown'
import { storyMetadata } from '@/lib/open-graph'
import { STARK_GRAIN } from '@/lib/stark-grain'
import { STARK_CTA, STARK_CTA_PRIMARY } from '@/lib/stark-cta'
import {
  afsluiterKnop,
  andereVerhalen,
  bestaandBeeld,
  getZichtbaarVerhaal,
  getZichtbareVerhalen,
  leestijd,
  voornaamVan,
} from '@/lib/verhalen'
import styles from '../verhalen.module.css'

type Props = { params: { slug: string } }

export const dynamicParams = false

export function generateStaticParams() {
  return getZichtbareVerhalen().map((verhaal) => ({ slug: verhaal.slug }))
}

export function generateMetadata({ params }: Props): Metadata {
  const verhaal = getZichtbaarVerhaal(params.slug)
  if (!verhaal) notFound()

  return storyMetadata({
    slug: verhaal.slug,
    title: `${verhaal.titel} — STARK! Hardenberg`,
    description: verhaal.beschrijving,
    imagePath: verhaal.foto,
    imageAlt: `Foto bij het verhaal van ${verhaal.verteller}`,
  })
}

function keepOneOnOne(text: string): ReactNode {
  if (!text.includes('1-op-1')) return text
  const parts = text.split('1-op-1')
  return parts.map((part, index) => (
    <span key={index}>
      {index > 0 ? <span className={styles.keep}>1&#8209;op&#8209;1</span> : null}
      {part}
    </span>
  ))
}

function MetaLine({
  parts,
  className,
  tail,
}: {
  parts: string[]
  className: string
  tail?: ReactNode
}) {
  const filled = parts.filter((part) => part.length > 0)
  return (
    <p className={className}>
      {filled.map((part, index) => (
        <span key={`${index}-${part}`}>
          {index > 0 ? <span className={styles.metaDot}> · </span> : null}
          <span className={styles.metaPart}>{keepOneOnOne(part)}</span>
        </span>
      ))}
      {tail ? (
        <>
          {filled.length > 0 ? <span className={styles.metaDot}> · </span> : null}
          <span className={styles.metaPart}>{tail}</span>
        </>
      ) : null}
    </p>
  )
}

function InlineText({ parts }: { parts: Inline[] }) {
  return parts.map((part, index) => {
    if (part.type === 'strong') return <strong key={index}>{part.text}</strong>
    if (part.type === 'link') {
      const external = /^https?:/.test(part.href)
      return (
        <a
          key={index}
          href={part.href}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {part.text}
        </a>
      )
    }
    return <span key={index}>{part.text}</span>
  })
}

export default function VerhaalPage({ params }: Props) {
  const verhaal = getZichtbaarVerhaal(params.slug)
  if (!verhaal) notFound()

  const knop = afsluiterKnop(verhaal.soort)
  const voornaam = voornaamVan(verhaal.verteller)
  const twijfelt = verhaal.twijfel.length > 0
  const meer = andereVerhalen(verhaal)
  const koffie = bestaandBeeld(['/images/tekening-koffie-klein.svg', '/images/tekening-koffie-klein.png'])
  const bandEronder = twijfelt || meer.length > 0

  const knopLink = (
    <a
      className={`${styles.cta} ${STARK_CTA} ${STARK_CTA_PRIMARY}`}
      href={knop.href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {knop.label}
    </a>
  )

  return (
    <>
      <StructuredData
        data={buildArticleJsonLd({
          headline: verhaal.titel,
          description: verhaal.beschrijving,
          datePublished: verhaal.datum,
          authorName: verhaal.verteller,
          imagePath: verhaal.foto,
          path: `/verhalen/${verhaal.slug}`,
        })}
      />
      <main>
        <article
          className={[styles.page, styles.article, bandEronder ? styles.pageBeforeDark : '']
            .filter(Boolean)
            .join(' ')}
        >
          <header className={styles.intro}>
            <h1 className="stark-h1">{verhaal.titel}</h1>
            <MetaLine
              className={`starkSectionMeta ${styles.metaName}`}
              parts={[verhaal.verteller, verhaal.bedrijf]}
            />
            <MetaLine
              className={`starkSectionMeta ${styles.metaProgram}`}
              parts={verhaal.bedrijf ? [verhaal.programma] : [verhaal.programma, verhaal.plaats]}
              tail={
                <>
                  {koffie ? <img src={koffie} alt="" className={styles.readIcon} /> : null}
                  Leestijd: {leestijd(verhaal)}
                </>
              }
            />
          </header>

          <div className={styles.columns}>
            <div className={styles.copy}>
              <div className={styles.prose}>
                {verhaal.blocks.map((block, index) => {
                  if (block.type === 'h1' || block.type === 'h2') {
                    return (
                      <h2 key={index} className="stark-h2">
                        <InlineText parts={block.inlines} />
                      </h2>
                    )
                  }
                  if (block.type === 'h3') {
                    return (
                      <h3 key={index} className="stark-h2">
                        <InlineText parts={block.inlines} />
                      </h3>
                    )
                  }
                  if (block.type === 'ul' || block.type === 'ol') {
                    const List = block.type
                    return (
                      <List key={index}>
                        {block.items.map((item, itemIndex) => (
                          <li key={itemIndex}>
                            <InlineText parts={item} />
                          </li>
                        ))}
                      </List>
                    )
                  }
                  return (
                    <p key={index}>
                      <InlineText parts={block.inlines} />
                    </p>
                  )
                })}
              </div>

              {twijfelt ? null : (
                <div className={styles.close}>
                  <a className={styles.more} href={verhaal.pagina}>
                    Meer over {verhaal.programma}
                  </a>
                  {knopLink}
                </div>
              )}
            </div>

            <div className={styles.side}>
              <figure className={styles.photo}>
                <StarkImage
                  src={verhaal.foto}
                  alt={`Foto bij het verhaal van ${verhaal.verteller}`}
                  fill
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  className={styles.photoImg}
                />
              </figure>

              <figure className={styles.quote}>
                <blockquote>
                  <p>{verhaal.uitspraak}</p>
                </blockquote>
                <figcaption>{voornaam}</figcaption>
              </figure>
            </div>
          </div>
        </article>

        {twijfelt ? (
          <section className={`${styles.doubt} ${STARK_GRAIN}`} aria-label="Tegen wie twijfelt">
            <div className={styles.doubtInner}>
              <div className={styles.doubtCopy}>
                <h2 className={`stark-h2 ${styles.doubtTitle}`}>Tegen wie twijfelt</h2>
                <blockquote className={styles.doubtQuote}>
                  <p>{verhaal.twijfel}</p>
                </blockquote>
                <p className="starkSectionMeta starkSectionMetaOnDark">{voornaam}</p>
                <div className={styles.doubtActions}>
                  {knopLink}
                  <a className={styles.doubtMore} href={verhaal.pagina}>
                    Meer over {verhaal.programma}
                  </a>
                </div>
              </div>
              <img
                src="/images/favicon/badge-stempel-wit-v2.png"
                alt=""
                aria-hidden="true"
                className={styles.stamp}
              />
            </div>
          </section>
        ) : null}

        {meer.length > 0 ? (
          <section className={styles.moreBand} aria-label="Meer starke verhalen">
            <div className={styles.moreHead}>
              <h2 className={`stark-h2 ${styles.moreTitle}`}>Meer starke verhalen</h2>
              <a className={styles.moreAll} href="/verhalen">
                Alle starke verhalen
              </a>
            </div>
            <ul className={`${styles.tegelGrid} ${styles.moreGrid}`}>
              {meer.map((item) => (
                <li key={item.slug}>
                  <VerhaalTegel verhaal={item} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
      <Footer variant={twijfelt && meer.length === 0 ? 'light' : 'dark'} />
    </>
  )
}
