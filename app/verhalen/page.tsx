import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import HandScript from '@/components/home/HandScript'
import StarkImage from '@/components/StarkImage'
import VerhaalTegel, { MetaDelen } from '@/components/verhalen/VerhaalTegel'
import { pageMetadata } from '@/lib/open-graph'
import { STARK_GRAIN } from '@/lib/stark-grain'
import { STARK_CTA, STARK_CTA_PRIMARY } from '@/lib/stark-cta'
import { bestaandBeeld, getZichtbareVerhalen, voornaamVan } from '@/lib/verhalen'
import styles from './verhalen.module.css'

const BESCHRIJVING =
  'Leden en bedrijven vertellen wat trainen en coachen bij STARK! in Hardenberg oplevert. Onze coaches leggen uit hoe het werkt.'

export const metadata = pageMetadata(
  'verhalen',
  'Starke verhalen — STARK! Hardenberg',
  BESCHRIJVING,
)

export default function VerhalenPage() {
  const verhalen = getZichtbareVerhalen()
  if (verhalen.length === 0) notFound()

  const [nieuwste, ...rest] = verhalen
  const handschrift = bestaandBeeld(['/images/handschrift-voor-bij-de-koffie-v2.png'])
  const koffie = bestaandBeeld(['/images/tekening-koffie-groot.svg', '/images/tekening-koffie-groot.png'])

  return (
    <>
      <main>
        <div className={`${styles.page} ${styles.pageBeforeDark}`}>
          <div className={styles.overview}>
            <header
              className={`${styles.overviewHead}${handschrift || koffie ? ` ${styles.overviewHeadMarked}` : ''}`}
            >
              <h1 className="stark-h1">Starke verhalen</h1>
              {handschrift || koffie ? (
                <div className={styles.overviewMarks}>
                  {handschrift ? (
                    <span className={styles.scriptMark}>
                      <HandScript
                        src={handschrift}
                        label="voor bij de koffie"
                        width={213}
                        height={46}
                        rotate={-2}
                      />
                    </span>
                  ) : null}
                  {koffie ? <img src={koffie} alt="" className={styles.cup} /> : null}
                </div>
              ) : null}
            </header>

            <p className={styles.brew}>Wij bouwen starke mensen. En wij brouwen starke koffie.</p>
            <p className={styles.lead}>
              Schenk een bakkie in. Thee mag ook. Leden en bedrijven vertellen wat trainen en coachen bij STARK! in
              Hardenberg oplevert. Onze coaches leggen uit hoe het werkt. Elke maand komt er een verhaal bij.
            </p>

            <a className={styles.feature} href={`/verhalen/${nieuwste.slug}`}>
              <span className={styles.featurePhoto}>
                <StarkImage
                  src={nieuwste.foto}
                  alt=""
                  fill
                  priority
                  hoverColor
                  sizes="(min-width: 1024px) 52vw, 100vw"
                  className={styles.photoImg}
                />
              </span>
              <span className={styles.featureCopy}>
                <p className={`starkSectionMeta ${styles.featureLabel}`}>Nieuwste verhaal</p>
                <p className={styles.featureQuote}>{nieuwste.uitspraak}</p>
                <p className={`starkSectionMeta ${styles.featureWho}`}>
                  <MetaDelen parts={[nieuwste.verteller, nieuwste.bedrijf]} />
                </p>
                <p className={`starkSectionMeta ${styles.featureProgram}`}>
                  <MetaDelen parts={[nieuwste.programma]} />
                </p>
                <p className={styles.featureCta}>Lees het verhaal van {voornaamVan(nieuwste.verteller)}</p>
              </span>
            </a>

            {rest.length > 0 ? (
              <ul className={`${styles.tegelGrid} ${styles.rest}`}>
                {rest.map((verhaal) => (
                  <li key={verhaal.slug}>
                    <VerhaalTegel verhaal={verhaal} />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        <section className={`${styles.doubt} ${STARK_GRAIN}`} aria-label="Jij zet de stappen. Wij lopen naast je.">
          <div className={styles.doubtInner}>
            <div className={styles.doubtCopy}>
              <h2 className={`stark-h2 ${styles.doubtTitle}`}>Jij zet de stappen. Wij lopen naast je.</h2>
              <div className={styles.doubtActions}>
                <a
                  className={`${styles.cta} ${STARK_CTA} ${STARK_CTA_PRIMARY}`}
                  href="https://kennismaken.starkhardenberg.nl"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Plan een kennismaking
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
      </main>
      <Footer variant="light" />
    </>
  )
}
