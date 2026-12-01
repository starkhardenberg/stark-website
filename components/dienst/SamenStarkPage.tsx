import fs from 'node:fs'
import path from 'node:path'
import Link from 'next/link'
import StarkImage from '@/components/StarkImage'
import Footer from '@/components/Footer'
import FaqList, { type FaqItem } from '@/components/faq/FaqList'
import FaqJsonLd from '@/components/FaqJsonLd'
import HeroTitle from '@/components/dienst/HeroTitle'
import { CloseStamp, Section, createPageRhythm } from '@/components/dienst/DienstParts'
import { getGoogleReviewStats } from '@/lib/google-reviews'
import { STARK_CTA, STARK_CTA_PRIMARY } from '@/lib/stark-cta'
import {
  BOOKINGS_URL,
  SAMEN_STARK_FAQ,
  SAMEN_STARK_FALLBACK,
  SAMEN_STARK_HERO,
  SAMEN_STARK_POLAROIDS,
  nextSamenStarkEdition,
  type SamenStarkEdition,
} from '@/content/samen-stark'
import styles from './DienstPage.module.css'
import local from './SamenStarkPage.module.css'

const STEPS = [
  {
    label: 'Stap 1',
    title: 'Kies je les',
    text: 'Je ziet meteen welke lessen nog plek hebben. Aanmelden duurt een minuut.',
  },
  {
    label: 'Stap 2',
    title: 'Train als duo',
    text: 'Je traint met een buddy: de persoon met wie je komt, of een lid dat wij aan je koppelen. De trainer past elke oefening aan op jouw niveau. Er is een extra trainer aanwezig, zodat we alle tijd hebben voor de nieuwe gezichten.',
  },
  {
    label: 'Stap 3',
    title: 'De derde helft',
    text: 'Na de les is er wat warms of kouds te drinken en iets lekkers. Trots als we zijn op onze mensen, maken we na afloop graag een foto van elk duo, met bezwete koppies en al.',
  },
  {
    label: 'Stap 4',
    title: 'Na afloop',
    text: 'Binnen drie dagen bellen we je om te horen hoe het was. Wil je verder? Dan plannen we samen een kennismaking.',
  },
] as const

const CONTACT_PHRASE = 'contact met ons op'

function faqItems(): FaqItem[] {
  return SAMEN_STARK_FAQ.map((item) => {
    const splitAt = item.answer.indexOf(CONTACT_PHRASE)
    if (splitAt === -1) return item
    return {
      question: item.question,
      schemaAnswer: item.answer,
      answer: (
        <>
          {item.answer.slice(0, splitAt)}
          <Link href="/contact" className={styles.link}>
            {CONTACT_PHRASE}
          </Link>
          {item.answer.slice(splitAt + CONTACT_PHRASE.length)}
        </>
      ),
    }
  })
}

function hasPublicImage(src: string) {
  return fs.existsSync(path.join(process.cwd(), 'public', src.replace(/^\//, '')))
}

function Signup({ className = '' }: { className?: string }) {
  return (
    <a href={BOOKINGS_URL} className={`${styles.button} ${STARK_CTA} ${STARK_CTA_PRIMARY} ${className}`}>
      Kies je les
    </a>
  )
}

function EditionStamp({ edition }: { edition: SamenStarkEdition }) {
  return (
    <div className={local.stamp} aria-hidden="true">
      <span className={local.stampInner}>
        <span className={local.stampDays}>{edition.stampDays}</span>
        <span className={local.stampMonth}>{edition.month}</span>
      </span>
    </div>
  )
}

function HeroWhen({ edition }: { edition: SamenStarkEdition | null }) {
  if (!edition) return <p className={local.when}>{SAMEN_STARK_FALLBACK}</p>
  return (
    <p className={local.when}>
      <b>Gratis proefles</b>
      {' · '}
      <b>
        {edition.weekday1Short} {edition.day1}
      </b>
      {' en '}
      <b>
        {edition.weekday2Short} {edition.day2}
      </b>
      {` ${edition.month} · Hardenberg`}
    </p>
  )
}

function Polaroid({
  src,
  caption,
  turn,
  position,
}: {
  src: string
  caption: string
  turn: number
  position: string
}) {
  const ready = hasPublicImage(src)
  return (
    <figure className={local.polaroid} style={{ ['--turn' as string]: `${turn}deg` }}>
      <span className={local.tape} aria-hidden="true" />
      <span className={local.shot}>
        {ready ? (
          <StarkImage
            src={src}
            alt=""
            fill
            unaltered
            quality={85}
            sizes="(min-width: 800px) 240px, 52vw"
            style={{ objectPosition: position }}
          />
        ) : null}
      </span>
      <figcaption className={local.caption}>{caption}</figcaption>
    </figure>
  )
}

export default async function SamenStarkPage() {
  const edition = nextSamenStarkEdition()
  const reviews = await getGoogleReviewStats({ rating: '5', count: 78 })
  const questions = faqItems()
  let section = 0
  const num = () => String(++section).padStart(2, '0')
  const { tone, footerTone } = createPageRhythm()
  const introTone = tone()
  const worksTone = tone()
  const praktischTone = tone()
  const faqTone = tone()
  const slotTone = tone()
  const heroReady = hasPublicImage(SAMEN_STARK_HERO)

  return (
    <main className={styles.page}>
      <FaqJsonLd items={questions} />

      <header className={styles.hero}>
        <div className={styles.heroSplit}>
          <div className={styles.heroPhotoWrap}>
            {heroReady ? (
              <StarkImage
                className={styles.heroPhoto}
                src={SAMEN_STARK_HERO}
                alt="Training in de zaal bij STARK! Hardenberg"
                fill
                unaltered
                priority
                quality={85}
                sizes="(min-width: 800px) 56vw, 100vw"
              />
            ) : (
              <span className={local.photoFallback} />
            )}
          </div>
          <div className={styles.heroCopy} data-hero-copy="">
            <div className={styles.heroStack}>
              {edition ? <EditionStamp edition={edition} /> : null}
              <HeroTitle className={local.samenTitle} word="SAMEN STARK!" breakBefore="STARK!" />
              <p className={styles.heroLine}>Eerst zweten, dan eten</p>
              <HeroWhen edition={edition} />
              {edition ? (
                <div className={local.heroAction} data-hero-follow="">
                  <Signup />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <Section number={num()} title="Kom een keer meetrainen." tone={introTone}>
        <div className={styles.prose}>
          <p>
            Twee keer per jaar zet STARK! de deur wijd open. Je traint gratis een gewone les mee, in een kleine groep met een trainer naast je. Na de les schuif je aan bij de derde helft: wat warms of kouds te drinken en iets lekkers.
          </p>
          <p>Kom alleen, of neem iemand mee. Kom je alleen, dan train je samen met een van onze leden.</p>
        </div>
        <ul className={`${styles.list} ${local.points}`}>
          <li>
            <b>Kleine groepen.</b> Maximaal 12 mensen, met een trainer die je ziet.
          </li>
          <li>
            <b>Echt werk.</b> Krachttraining en conditie met bijvoorbeeld zandzakken, sleetjes, kettlebells en stangen.
          </li>
          <li>
            <b>Sinds 2013 in Hardenberg.</b> Inmiddels {reviews.count} Google-reviews, gemiddeld {reviews.rating}{' '}
            sterren.
          </li>
        </ul>
        <CloseStamp lines={['Kom zelf.', 'Of neem iemand mee.']} />
      </Section>

      <Section number={num()} title="Hoe het werkt" tone={worksTone}>
        <div className={local.tiles}>
          {STEPS.map((step) => (
            <article key={step.label} className={local.tile}>
              <p className={local.stepLabel}>{step.label}</p>
              <h3 className={styles.h3}>{step.title}</h3>
              <p className={local.tileText}>
                {step.label === 'Stap 1' ? (
                  <>
                    {edition ? edition.stepChoice : `${SAMEN_STARK_FALLBACK}.`} {step.text}
                  </>
                ) : (
                  step.text
                )}
              </p>
            </article>
          ))}
        </div>

        <div className={local.duo}>
          <div className={local.duoLead}>
            <CloseStamp lines={['Eerst zweten,', 'dan eten.']} />
            <p className={local.kicker}>De derde helft</p>
            <p className={local.duoText}>
              Wat warms of kouds te drinken en iets lekkers. En een foto van jullie duo, met bezwete koppies en al.
            </p>
          </div>
          <div className={local.polaroids}>
            {SAMEN_STARK_POLAROIDS.map((photo) => (
              <Polaroid
                key={photo.src}
                src={photo.src}
                caption={photo.caption}
                turn={photo.turn}
                position={photo.position}
              />
            ))}
          </div>
        </div>
      </Section>

      <Section number={num()} title="Praktisch" tone={praktischTone}>
        <div className={styles.groups}>
          <div className={styles.group}>
            <h3 className={styles.h3}>Wanneer</h3>
            <ul className={styles.list}>
              {edition ? (
                <>
                  <li>
                    <b>{edition.when1}</b>
                  </li>
                  <li>
                    <b>{edition.when2}</b>
                  </li>
                </>
              ) : (
                <li>{SAMEN_STARK_FALLBACK}</li>
              )}
              <li>De les kies je bij het aanmelden</li>
            </ul>
          </div>
          <div className={styles.group}>
            <h3 className={styles.h3}>Wat kost het</h3>
            <p className={local.price}>€ 0</p>
            <p className={local.priceNote}>Samen STARK! is gratis.</p>
          </div>
          <div className={styles.group}>
            <h3 className={styles.h3}>Wat neem je mee</h3>
            <ul className={styles.list}>
              <li>Sportkleding</li>
              <li>Sportschoenen</li>
              <li>Een flesje water</li>
            </ul>
          </div>
        </div>
        {edition ? <Signup className={`${styles.buttonTiles} ${styles.buttonWide}`} /> : null}
      </Section>

      <Section number={num()} title="Goede vragen" tone={faqTone}>
        <FaqList tone={faqTone} items={questions} />
      </Section>

      <Section
        className={local.slot}
        number={num()}
        title={
          <>
            Kom zelf.
            <br />
            Of neem iemand mee.
          </>
        }
        tone={slotTone}
      >
        <div className={styles.prose}>
          <p>
            {edition
              ? `Twee dagen gratis meetrainen: ${edition.closeDates}. Aanmelden duurt een minuut.`
              : `${SAMEN_STARK_FALLBACK}.`}
          </p>
        </div>
        {edition ? <Signup className={styles.buttonSlot} /> : null}
      </Section>

      <Footer variant={footerTone()} />
    </main>
  )
}
