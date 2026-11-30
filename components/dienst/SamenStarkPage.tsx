import fs from 'node:fs'
import path from 'node:path'
import StarkImage from '@/components/StarkImage'
import Footer from '@/components/Footer'
import FaqList from '@/components/faq/FaqList'
import FaqJsonLd from '@/components/FaqJsonLd'
import HeroTitle from '@/components/dienst/HeroTitle'
import { CloseStamp, Section, createPageRhythm } from '@/components/dienst/DienstParts'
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
    title: 'Meld je aan',
    text: 'Bij het aanmelden zie je meteen welke lessen nog plek hebben. Vul in wie je meeneemt. Kom je alleen, vul dan \'zelf\' in.',
  },
  {
    label: 'Stap 2',
    title: 'Train als duo',
    text: 'Je traint samen met je buddy. De coach stelt elk duo bij de start kort voor. Je doet dezelfde workout als de rest van de groep, op jouw niveau. Een extra coach heeft alle tijd voor de gasten.',
  },
  {
    label: 'Stap 3',
    title: 'De derde helft',
    text: 'Na de les drink je koffie of iets kouds, en er is iets lekkers en gezonds. Elk duo gaat op de foto, met bezwete koppies en al. Die foto neem je mee naar huis.',
  },
  {
    label: 'Stap 4',
    title: 'Na afloop',
    text: 'Binnen drie dagen bellen wij je. We willen horen hoe het was. Wil je daarna verder? Dan plannen we samen een kennismaking.',
  },
] as const

function hasPublicImage(src: string) {
  return fs.existsSync(path.join(process.cwd(), 'public', src.replace(/^\//, '')))
}

function Signup({ className = '' }: { className?: string }) {
  return (
    <a href={BOOKINGS_URL} className={`${styles.button} ${STARK_CTA} ${STARK_CTA_PRIMARY} ${className}`}>
      Meld je aan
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
      {edition.weekday1Short} <b>{edition.day1}</b> en {edition.weekday2Short} <b>{edition.day2}</b> {edition.month}
      {' · Hardenberg · gratis'}
    </p>
  )
}

function Polaroid({
  src,
  caption,
  turn,
}: {
  src: string
  caption: string
  turn: number
}) {
  const ready = hasPublicImage(src)
  return (
    <figure className={local.polaroid} style={{ ['--turn' as string]: `${turn}deg` }}>
      <span className={local.tape} aria-hidden="true" />
      <span className={local.shot}>
        {ready ? (
          <StarkImage src={src} alt={caption} fill quality={85} sizes="(min-width: 800px) 240px, 52vw" />
        ) : null}
      </span>
      <figcaption className={local.caption}>{caption}</figcaption>
    </figure>
  )
}

export default function SamenStarkPage() {
  const edition = nextSamenStarkEdition()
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
      <FaqJsonLd items={SAMEN_STARK_FAQ} />

      <header className={styles.hero}>
        <div className={styles.heroSplit}>
          <div className={styles.heroPhotoWrap}>
            {heroReady ? (
              <StarkImage
                className={styles.heroPhoto}
                src={SAMEN_STARK_HERO}
                alt="Twee mensen trainen samen bij STARK! Hardenberg"
                fill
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

      <Section number={num()} title="Twee dagen. Iedereen neemt iemand mee." tone={introTone}>
        <div className={styles.prose}>
          <p>
            Leden trainen samen met iemand die ze meenemen. Een vriendin, je zus, een collega, je buurman. Je traint een gewone STARK!-les als duo. Daarna schuif je aan bij de derde helft.
          </p>
          <p>Ken je niemand die lid is? Kom gerust zelf. Wij zorgen voor een buddy.</p>
        </div>
        <CloseStamp lines={['Jij neemt iemand mee.', 'Wij doen de rest.']} />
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
              Koffie, iets kouds en iets lekkers. Jullie duofoto gaat mee naar huis.
            </p>
          </div>
          <div className={local.polaroids}>
            {SAMEN_STARK_POLAROIDS.map((photo) => (
              <Polaroid key={photo.src} src={photo.src} caption={photo.caption} turn={photo.turn} />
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
        <FaqList tone={faqTone} items={SAMEN_STARK_FAQ} />
      </Section>

      <Section
        className={local.slot}
        number={num()}
        title={
          <>
            Neem iemand mee.
            <br />
            Of kom lekker zelf.
          </>
        }
        tone={slotTone}
      >
        <div className={styles.prose}>
          <p>
            {edition ? `${edition.closeDates} Aanmelden duurt een minuut.` : `${SAMEN_STARK_FALLBACK}.`}
          </p>
        </div>
        {edition ? <Signup className={styles.buttonSlot} /> : null}
      </Section>

      <Footer variant={footerTone()} />
    </main>
  )
}
