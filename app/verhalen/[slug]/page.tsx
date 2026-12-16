import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import HandScript from '@/components/home/HandScript'
import KoffieKopje, { koffieKopjeReady } from '@/components/home/KoffieKopje'
import StarkImage from '@/components/StarkImage'
import StructuredData from '@/components/StructuredData'
import VerhaalMaat from '@/components/verhalen/VerhaalMaat'
import VerhaalTegel from '@/components/verhalen/VerhaalTegel'
import { buildArticleJsonLd } from '@/lib/json-ld'
import type { Inline, LegalBlock } from '@/lib/legal-markdown'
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
  verhaalKop,
  voornaamVan,
} from '@/lib/verhalen'
import styles from '../verhalen.module.css'

const LEESTIJD_BEELD = {
  'één espresso': { src: '/images/handschrift-leestijd-espresso.png', width: 1760, height: 300 },
  'één bak koffie': { src: '/images/handschrift-leestijd-bak-koffie.png', width: 2052, height: 300 },
  'twee bakjes koffie': { src: '/images/handschrift-leestijd-twee-bakjes.png', width: 2576, height: 300 },
} as const

const READ_H = 28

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
    title: verhaalKop(verhaal),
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

function blockText(block: LegalBlock) {
  if (block.type === 'ul' || block.type === 'ol') {
    return block.items.map((item) => item.map((part) => part.text).join('')).join(' ')
  }
  return block.inlines.map((part) => part.text).join('')
}

type StoryPart = { blocks: LegalBlock[]; quoteAtStart: boolean }

/** Delen per h2. De quote hoort bij het deel waar de zin letterlijk in staat. */
function storyParts(blocks: LegalBlock[], uitspraak: string): { parts: StoryPart[]; quoteAt: number } {
  const parts: StoryPart[] = []
  let current: LegalBlock[] = []

  for (const block of blocks) {
    if ((block.type === 'h1' || block.type === 'h2') && current.length > 0) {
      parts.push({ blocks: current, quoteAtStart: false })
      current = [block]
    } else {
      current.push(block)
    }
  }
  if (current.length > 0) parts.push({ blocks: current, quoteAtStart: false })
  if (parts.length === 0) return { parts, quoteAt: -1 }

  const found = parts.findIndex((part) => part.blocks.map(blockText).join('\n').includes(uitspraak))
  const quoteAt = found >= 0 ? found : Math.floor((parts.length - 1) / 2)
  const opening = parts[0]
  if (!opening || quoteAt !== 0 || opening.blocks.length < 2) return { parts, quoteAt }

  const firstParagraph = opening.blocks.findIndex((block) => block.type === 'p')
  const splitAt = firstParagraph >= 0 ? firstParagraph + 1 : 1
  if (splitAt >= opening.blocks.length) return { parts, quoteAt }

  return {
    parts: [
      { blocks: opening.blocks.slice(0, splitAt), quoteAtStart: false },
      { blocks: opening.blocks.slice(splitAt), quoteAtStart: true },
      ...parts.slice(1),
    ],
    quoteAt: 1,
  }
}

function Blocks({ blocks, lead }: { blocks: LegalBlock[]; lead: boolean }) {
  let leadUsed = false
  return blocks.map((block, index) => {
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
    const isLead = lead && !leadUsed && block.type === 'p'
    if (isLead) leadUsed = true
    return (
      <p key={index} className={isLead ? styles.leadIn : undefined}>
        <InlineText parts={block.inlines} />
      </p>
    )
  })
}

function WieZin({ wie, programma, pagina }: { wie: string; programma: string; pagina: string }) {
  const at = programma.length > 0 ? wie.indexOf(programma) : -1
  if (at < 0) return <p className={styles.wie}>{wie}</p>
  return (
    <p className={styles.wie}>
      {wie.slice(0, at)}
      <a href={pagina}>{keepOneOnOne(programma)}</a>
      {wie.slice(at + programma.length)}
    </p>
  )
}

function LeestijdMark({ tijd }: { tijd: string }) {
  const beeld = LEESTIJD_BEELD[tijd as keyof typeof LEESTIJD_BEELD]
  const src = beeld ? bestaandBeeld([beeld.src]) : null
  if (!src || !beeld) return <p className={styles.readFallback}>Leestijd: {tijd}</p>

  const width = Math.round((READ_H * beeld.width) / beeld.height)
  return (
    <span className={styles.readMark} style={{ ['--ratio' as string]: String(beeld.width / beeld.height) }}>
      <HandScript src={src} label={`Leestijd: ${tijd}`} width={width} height={READ_H} />
    </span>
  )
}

function PullQuote({ text }: { text: string }) {
  return (
    <blockquote className={styles.pull} data-pull="">
      <p>{text}</p>
    </blockquote>
  )
}

export default function VerhaalPage({ params }: Props) {
  const verhaal = getZichtbaarVerhaal(params.slug)
  if (!verhaal) notFound()

  const knop = afsluiterKnop(verhaal.soort)
  const voornaam = voornaamVan(verhaal.verteller)
  const twijfelt = verhaal.twijfel.length > 0
  const meer = andereVerhalen(verhaal)
  const bandEronder = twijfelt || meer.length > 0
  const kop = verhaalKop(verhaal)
  const tijd = leestijd(verhaal)
  const { parts, quoteAt } = storyParts(verhaal.blocks, verhaal.uitspraak)
  const koffie = koffieKopjeReady()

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
          headline: kop,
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
            {verhaal.ondertitel ? <p className={styles.dek}>{verhaal.ondertitel}</p> : null}
          </header>

          <VerhaalMaat className={styles.story} stack={quoteAt >= 0 && quoteAt <= 1}>
            <aside className={styles.rail}>
              <div data-polaroid="">
                <div className={styles.shotStage}>
                  <figure className={styles.shot}>
                    <div className={styles.shotPhoto}>
                      <StarkImage
                        src={verhaal.foto}
                        alt={`Foto bij het verhaal van ${verhaal.verteller}`}
                        fill
                        sizes="(min-width: 1024px) 380px, 100vw"
                        className={styles.photoImg}
                      />
                    </div>
                    <figcaption className={styles.shotCap}>
                      <LeestijdMark tijd={tijd} />
                    </figcaption>
                  </figure>
                  {koffie ? <KoffieKopje className={styles.shotCup} /> : null}
                </div>
                {verhaal.wie ? (
                  <WieZin wie={verhaal.wie} programma={verhaal.programma} pagina={verhaal.pagina} />
                ) : null}
              </div>
              <blockquote className={`${styles.pull} ${styles.railPull}`} data-rail-pull="">
                <p>{verhaal.uitspraak}</p>
              </blockquote>
            </aside>

            <div className={styles.storyText}>
              {parts.map((part, index) => {
                const isOpening = index === 0
                const placeQuote = index === quoteAt
                const paraCount = part.blocks.filter((block) => block.type === 'p').length
                const quoteBeforeBody = placeQuote && (part.quoteAtStart || paraCount <= 1)
                const firstParagraph = part.blocks.findIndex((block) => block.type === 'p')
                const head = placeQuote && !quoteBeforeBody ? part.blocks.slice(0, firstParagraph) : quoteBeforeBody ? part.blocks.slice(0, firstParagraph === -1 ? part.blocks.length : firstParagraph) : []
                const lead = placeQuote && !quoteBeforeBody && firstParagraph >= 0 ? part.blocks.slice(firstParagraph, firstParagraph + 1) : []
                const tail = placeQuote
                  ? quoteBeforeBody
                    ? part.blocks.slice(firstParagraph === -1 ? part.blocks.length : firstParagraph)
                    : part.blocks.slice(firstParagraph + 1)
                  : part.blocks

                return (
                  <section
                    key={index}
                    className={[
                      styles.part,
                      isOpening ? styles.partOpen : '',
                      placeQuote ? styles.partQuote : '',
                      quoteBeforeBody ? styles.quoteBefore : styles.quoteAfter,
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    {...(placeQuote ? { 'data-quote-part': '' } : {})}
                  >
                    {placeQuote ? (
                      <>
                        {head.length > 0 ? (
                          <div className={`${styles.partHead} ${styles.prose}`}>
                            <Blocks blocks={head} lead={isOpening} />
                          </div>
                        ) : null}
                        {lead.length > 0 ? (
                          <div className={`${styles.partLead} ${styles.prose}`}>
                            <Blocks blocks={lead} lead={isOpening} />
                          </div>
                        ) : null}
                        <PullQuote text={verhaal.uitspraak} />
                        {tail.length > 0 ? (
                          <div className={`${styles.partTail} ${styles.prose}`}>
                            <Blocks blocks={tail} lead={isOpening && head.length === 0 && lead.length === 0} />
                          </div>
                        ) : null}
                      </>
                    ) : (
                      <div className={`${styles.partCopy} ${styles.prose}`}>
                        <Blocks blocks={part.blocks} lead={isOpening} />
                      </div>
                    )}
                  </section>
                )
              })}

              {twijfelt ? null : (
                <div className={styles.close}>
                  <a className={styles.more} href={verhaal.pagina}>
                    Meer over {verhaal.programma}
                  </a>
                  {knopLink}
                </div>
              )}
            </div>
          </VerhaalMaat>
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
