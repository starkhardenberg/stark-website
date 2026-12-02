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
    text: 'Na de les schuif je aan bij de derde helft: wat warms of kouds te drinken, iets gezonds en lekkers, en een foto van jullie duo.',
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

function HeroWhen({ edition }: { edition: SamenStarkEdition | null }) {
  return (
    <div className={local.meta}>
      {edition ? `${edition.heroWhen} · Hardenberg` : SAMEN_STARK_FALLBACK}
    </div>
  )
}

function Polaroid({
  src,
  turn,
  ratio,
}: {
  src: string
  turn: number
  ratio: string
}) {
  const ready = hasPublicImage(src)
  const [width, height] = ratio.split('/').map((part) => Number(part.trim()))
  return (
    <figure
      className={local.polaroid}
      style={{
        ['--turn' as string]: `${turn}deg`,
        ['--ratio' as string]: ratio,
        ['--grow' as string]: String(width / height),
      }}
    >
      <span className={local.tape} aria-hidden="true" />
      <span className={local.shot}>
        {ready ? (
          <StarkImage
            src={src}
            alt=""
            fill
            quality={85}
            sizes="(min-width: 800px) 36vw, 86vw"
            style={{ objectFit: 'cover' }}
          />
        ) : null}
      </span>
    </figure>
  )
}

export default async function SamenStarkPage() {
  const edition = nextSamenStarkEdition()
  const reviews = await getGoogleReviewStats({ rating: '5', count: 78 }, { revalidate: false })
  const questions = faqItems()
  let section = 0
  const num = () => String(++section).padStart(2, '0')
  const { tone, footerTone } = createPageRhythm()
  const introTone = tone()
  const thirdTone = tone()
  const worksTone = tone()
  const faqTone = tone()
  const praktischTone = tone()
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
          <div className={`${styles.heroCopy} ${local.copy}`} data-hero-copy="">
            <div className={`${styles.heroStack} ${local.stack}`}>
              <HeroTitle
                className={local.samenTitle}
                word="SAMEN STARK!"
                breakBefore="STARK!"
                keepCentered
              />
              <div className={local.offer}>Gratis proefles</div>
              <HeroWhen edition={edition} />
              {edition ? (
                <div className={local.heroAction}>
                  <Signup />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <Section number={num()} title="Kom een keer meetrainen!" tone={introTone}>
        <div className={styles.prose}>
          <p>
            Twee keer per jaar zet STARK! de deur wijd open. Je traint gratis een gewone les mee, in een kleine groep met een trainer naast je. Na de les schuif je aan bij de derde helft: wat warms of kouds te drinken en iets gezonds en lekkers.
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

      <section className={`${thirdTone === 'dark' ? styles.dark : styles.light} ${local.third}`}>
        <div className={`${styles.wrap} ${local.wide}`}>
          <div className={`${styles.sec} ${local.plain}`}>
            <h2 className={`${styles.h2} ${local.thirdHead}`}>
              Eerst zweten,
              <br />
              dan eten.
            </h2>
            <div className={`${styles.secBody} ${local.duo}`}>
              <div className={local.duoLead}>
                <p className={local.kicker}>De derde helft</p>
                <p className={local.duoText}>
                  Na de les schuif je aan bij de derde helft: wat warms of kouds te drinken en iets gezonds en lekkers. En omdat we trots op jullie zijn, gaan jullie na afloop samen op de foto. Bezwete koppies en al.
                </p>
              </div>
              <div className={local.polaroids}>
                {SAMEN_STARK_POLAROIDS.map((photo) => (
                  <Polaroid key={photo.src} src={photo.src} turn={photo.turn} ratio={photo.ratio} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Section number={num()} title="Hoe het werkt" tone={worksTone}>
        <div className={local.tiles}>
          {STEPS.map((step) => (
            <article key={step.label} className={`${styles.group} ${local.step}`}>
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
              {step.label === 'Stap 1' ? (
                <a href={BOOKINGS_URL} className={local.stepLink}>
                  Kies je les →
                </a>
              ) : null}
            </article>
          ))}
        </div>
      </Section>

      <Section number={num()} title="Goede vragen" tone={faqTone}>
        <FaqList tone={faqTone} items={questions} />
      </Section>

      <Section number={num()} title="Praktisch" tone={praktischTone}>
        <div className={styles.groups}>
          <div className={styles.group}>
            <h3 className={styles.h3}>Wanneer</h3>
            <ul className={styles.list}>
              {edition ? (
                <>
                  <li>{edition.when1}</li>
                  <li>{edition.when2}</li>
                </>
              ) : (
                <li>{SAMEN_STARK_FALLBACK}</li>
              )}
              <li>Lestijd kies je zelf</li>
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

      <Footer variant={footerTone()} />
    </main>
  )
}
