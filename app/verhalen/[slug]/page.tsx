import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import KoffieKopje, { koffieKopjeReady } from '@/components/home/KoffieKopje'
import StarkImage from '@/components/StarkImage'
import StructuredData from '@/components/StructuredData'
import VerhaalTegel, { MetaDelen } from '@/components/verhalen/VerhaalTegel'
import { buildArticleJsonLd } from '@/lib/json-ld'
import type { Inline, LegalBlock } from '@/lib/legal-markdown'
import { storyMetadata } from '@/lib/open-graph'
import { STARK_GRAIN } from '@/lib/stark-grain'
import { STARK_CTA, STARK_CTA_PRIMARY } from '@/lib/stark-cta'
import LeestijdMark from '@/components/verhalen/LeestijdMark'
import VerhaalTwijfelActies from '@/components/verhalen/VerhaalTwijfelActies'
import {
  afsluiterKnop,
  andereVerhalen,
  getZichtbaarVerhaal,
  getZichtbareVerhalen,
  leestijd,
  verhaalKop,
  voornaamVan,
  type Verhaal,
  type Zijquote,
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

function storyParts(blocks: LegalBlock[]) {
  const parts: LegalBlock[][] = []
  let current: LegalBlock[] = []

  for (const block of blocks) {
    if ((block.type === 'h1' || block.type === 'h2') && current.length > 0) {
      parts.push(current)
      current = [block]
    } else {
      current.push(block)
    }
  }
  if (current.length > 0) parts.push(current)
  return parts
}

function partHeading(blocks: LegalBlock[]) {
  const head = blocks.find((block) => block.type === 'h1' || block.type === 'h2')
  return head ? blockText(head).trim() : ''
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

function WieTekst({ wie, programma, pagina }: { wie: string; programma: string; pagina: string }) {
  const at = programma.length > 0 ? wie.indexOf(programma) : -1
  if (at < 0) return <>{wie}</>
  return (
    <>
      {wie.slice(0, at)}
      <a href={pagina}>{keepOneOnOne(programma)}</a>
      {wie.slice(at + programma.length)}
    </>
  )
}

const ACCENT_CLASS = {
  mat: styles.mat,
  doorgestreept: styles.strike,
  pijl: styles.pijl,
  zweeft: styles.zweeft,
  knop: styles.knopWoord,
  oranje: styles.oranje,
} as const

function QuoteKnop() {
  return (
    <span className={styles.knop} aria-hidden="true">
      <svg viewBox="0 0 32 32" focusable="false">
        <circle cx="16" cy="16" r="11.4" />
        <circle cx="16" cy="16" r="6.4" />
        <path d="M16 16 L22.6 7.6" />
        <path className={styles.knopStreep} d="M16 2.2 V5.1" />
        <path className={styles.knopStreep} d="M26.4 6.2 L24.4 8.2" />
        <path className={styles.knopStreep} d="M29.8 16 H26.9" />
      </svg>
    </span>
  )
}

function QuoteBody({ tekst, accent, type }: Pick<Zijquote, 'tekst' | 'accent' | 'type'>) {
  if (!accent || !type) return tekst
  const at = tekst.indexOf(accent)
  if (at < 0) return tekst
  return (
    <>
      {tekst.slice(0, at)}
      {type === 'zweeft' ? (
        <span className={styles.zweeft}>
          <span className={styles.zweeftWoord}>{accent}</span>
        </span>
      ) : type === 'knop' ? (
        <>
          <span className={ACCENT_CLASS.knop}>{accent}</span>
          <QuoteKnop />
        </>
      ) : (
        <span className={ACCENT_CLASS[type]}>{accent}</span>
      )}
      {tekst.slice(at + accent.length)}
    </>
  )
}

function HangZin({ children }: { children: ReactNode }) {
  return (
    <p>
      <span className={styles.hang} aria-hidden="true">
        {'\u201C'}
      </span>
      {children}
      <span className={styles.endQuote} aria-hidden="true">
        {'\u201D'}
      </span>
    </p>
  )
}

function SideQuote({ quote }: { quote: Zijquote }) {
  return (
    <blockquote
      className={`${styles.pull} ${styles.sideQuote}`}
      data-mobile={quote.mobiel ? 'ja' : 'nee'}
      style={{ ['--quote-top' as string]: `${quote.top}px` }}
    >
      <HangZin>
        <QuoteBody tekst={quote.tekst} accent={quote.accent} type={quote.type} />
      </HangZin>
    </blockquote>
  )
}

function LiggendeTegel({ verhaal }: { verhaal: Verhaal }) {
  return (
    <a className={styles.wideTegel} href={`/verhalen/${verhaal.slug}`}>
      <span className={styles.widePhoto}>
        <StarkImage
          src={verhaal.foto}
          alt=""
          fill
          sizes="(min-width: 900px) 620px, 100vw"
          className={`${styles.photoImg} ${styles.tegelImg}`}
        />
      </span>
      <span className={styles.wideCopy}>
        <p className={styles.wideQuote}>{verhaal.uitspraak}</p>
        <p className={`starkSectionMeta ${styles.wideName}`}>
          <MetaDelen parts={[voornaamVan(verhaal.verteller), verhaal.bedrijf]} />
        </p>
        <p className={`starkSectionMeta ${styles.wideProgram}`}>
          <span className={styles.metaPart}>{keepOneOnOne(verhaal.programma)}</span>
        </p>
        <p className={styles.wideLink}>Lees het verhaal →</p>
      </span>
    </a>
  )
}

export default function VerhaalPage({ params }: Props) {
  const verhaal = getZichtbaarVerhaal(params.slug)
  if (!verhaal) notFound()

  const knop = afsluiterKnop(verhaal.soort)
  const voornaam = voornaamVan(verhaal.verteller)
  const twijfelt = verhaal.twijfel.length > 0
  const meer = andereVerhalen(verhaal)
  const kop = verhaalKop(verhaal)
  const tijd = leestijd(verhaal)
  const parts = storyParts(verhaal.blocks)
  const koffie = koffieKopjeReady()
  const dek = verhaal.subregel || verhaal.ondertitel
  const headings = parts.map(partHeading)

  for (const quote of verhaal.zijquotes) {
    if (!headings.includes(quote.deel)) {
      throw new Error(`${verhaal.slug}: zijquote hoort bij een ontbrekende kop: ${quote.deel}`)
    }
  }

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
        <article className={`${styles.page} ${styles.article}`}>
          <div className={styles.frame}>
            <div className={styles.layout}>
              <header className={styles.intro}>
                <h1 className="stark-h1">{verhaal.titel}</h1>
                {dek ? <p className={styles.dek}>{dek}</p> : null}
                {verhaal.wie ? (
                  <p className={styles.byline}>
                    <span className={styles.byName}>{verhaal.verteller}</span>{' '}
                    <span className={styles.byText}>
                      <WieTekst wie={verhaal.wie} programma={verhaal.programma} pagina={verhaal.pagina} />
                    </span>
                  </p>
                ) : null}
              </header>

              <aside className={styles.rail}>
                <div className={styles.shotStage}>
                  <figure className={styles.shot}>
                    <div className={styles.shotPhoto}>
                      <StarkImage
                        src={verhaal.foto}
                        alt={`Foto bij het verhaal van ${verhaal.verteller}`}
                        fill
                        sizes="(min-width: 900px) 440px, 100vw"
                        className={styles.photoImg}
                      />
                    </div>
                    <figcaption className={styles.shotCap}>
                      <LeestijdMark tijd={tijd} />
                    </figcaption>
                  </figure>
                  {koffie ? <KoffieKopje className={styles.shotCup} /> : null}
                </div>
              </aside>

              <div className={styles.storyText}>
                {parts.map((blocks, index) => {
                  const heading = headings[index]
                  const quotes = verhaal.zijquotes.filter((quote) => quote.deel === heading)
                  return (
                    <section key={index} className={[styles.part, index === 0 ? styles.partOpen : ''].filter(Boolean).join(' ')}>
                      <div className={`${styles.partCopy} ${styles.prose}`}>
                        <Blocks blocks={blocks} lead={index === 0} />
                      </div>
                      {quotes.map((quote) => (
                        <SideQuote key={`${quote.deel}-${quote.top}`} quote={quote} />
                      ))}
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
            </div>

            {twijfelt ? (
              <section className={`${styles.doubt} ${STARK_GRAIN}`} aria-label="Tegen wie twijfelt">
                <div className={styles.doubtInner}>
                  <div className={styles.doubtCopy}>
                    <h2 className={`stark-h2 ${styles.doubtTitle}`}>Tegen wie twijfelt</h2>
                    <blockquote className={styles.doubtQuote}>
                      <HangZin>{verhaal.twijfel}</HangZin>
                    </blockquote>
                    <p className="starkSectionMeta starkSectionMetaOnDark">{voornaam}</p>
                    <VerhaalTwijfelActies
                      workshop={verhaal.workshop}
                      pagina={verhaal.pagina}
                      programma={keepOneOnOne(verhaal.programma)}
                      fallbackHref={knop.href}
                      fallbackLabel={knop.label}
                      ctaClassName={styles.cta}
                    />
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
                {meer.length < 3 ? (
                  <ul className={styles.wideList}>
                    {meer.map((item) => (
                      <li key={item.slug}>
                        <LiggendeTegel verhaal={item} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className={`${styles.tegelGrid} ${styles.moreGrid}`}>
                    {meer.map((item) => (
                      <li key={item.slug}>
                        <VerhaalTegel verhaal={item} />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ) : null}
          </div>
        </article>
      </main>
      <Footer variant="dark" />
    </>
  )
}
