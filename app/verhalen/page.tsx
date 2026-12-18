import { notFound } from 'next/navigation'
import Footer from '@/components/Footer'
import HandScript from '@/components/home/HandScript'
import KoffieKopje, { koffieKopjeReady } from '@/components/home/KoffieKopje'
import StarkImage from '@/components/StarkImage'
import LeestijdMark from '@/components/verhalen/LeestijdMark'
import { MetaDelen } from '@/components/verhalen/VerhaalTegel'
import { pageMetadata } from '@/lib/open-graph'
import { STARK_GRAIN } from '@/lib/stark-grain'
import { STARK_CTA, STARK_CTA_PRIMARY } from '@/lib/stark-cta'
import { bestaandBeeld, getGepubliceerdeVerhalen, leestijd, maandLabel, voornaamVan, type Verhaal } from '@/lib/verhalen'
import styles from './verhalen.module.css'

const BESCHRIJVING =
  'Leden en bedrijven vertellen wat trainen en coachen bij STARK! in Hardenberg oplevert. Onze coaches leggen uit hoe het werkt.'

export const metadata = pageMetadata(
  'verhalen',
  'Starke verhalen — STARK! Hardenberg',
  BESCHRIJVING,
)

function OverzichtTegel({ verhaal, index }: { verhaal: Verhaal; index: number }) {
  const tilt = index % 2 === 0 ? styles.kaartTiltA : styles.kaartTiltB
  const tapeTilt = index % 2 === 0 ? styles.tapeNeg : styles.tapePos

  return (
    <a className={styles.kaart} href={`/verhalen/${verhaal.slug}`}>
      <span className={styles.kaartStage}>
        <span className={`${styles.kaartShot} ${tilt}`}>
          <span className={styles.kaartFrame}>
            <StarkImage
              src={verhaal.foto}
              alt=""
              fill
              hoverColor
              sizes="300px"
              className={styles.photoImg}
            />
          </span>
          <span className={styles.kaartCap}>
            <LeestijdMark tijd={leestijd(verhaal)} className={styles.kaartRead} direct />
          </span>
          <span className={`${styles.tape} ${styles.tapeSmall} ${tapeTilt}`}>{maandLabel(verhaal.datum)}</span>
        </span>
      </span>
      <span className={styles.kaartCopy}>
        <p className={styles.kaartQuote}>{verhaal.uitspraak}</p>
        <p className={`starkSectionMeta ${styles.kaartName}`}>
          <MetaDelen parts={[voornaamVan(verhaal.verteller), verhaal.bedrijf]} />
        </p>
        <p className={styles.kaartLink}>Lees het verhaal →</p>
      </span>
    </a>
  )
}

export default function VerhalenPage() {
  const verhalen = getGepubliceerdeVerhalen()
  if (verhalen.length === 0) notFound()

  const [nieuwste, ...rest] = verhalen
  const handschrift = bestaandBeeld(['/images/handschrift-voor-bij-de-koffie-dun.png'])
  const koffie = koffieKopjeReady()
  const restKlas = rest.length === 1 ? styles.restOne : rest.length === 2 ? styles.restTwo : styles.restMany

  return (
    <>
      <main>
        <div className={`${styles.page} ${styles.overview}`}>
          <div className={styles.frame}>
            <header
              className={`${styles.overviewHead}${handschrift || koffie ? ` ${styles.overviewHeadMarked}` : ''}`}
            >
              <h1 className="stark-h1">Starke verhalen</h1>
              {handschrift || koffie ? (
                <div className={styles.overviewMarks}>
                  {koffie ? <KoffieKopje className={styles.cup} /> : null}
                  {handschrift ? (
                    <span className={styles.scriptMark}>
                      <HandScript
                        src={handschrift}
                        label="voor bij de koffie"
                        width={231}
                        height={46}
                        rotate={-2}
                      />
                    </span>
                  ) : null}
                </div>
              ) : null}
            </header>

            <div className={styles.overviewIntro}>
              <p className={styles.brew}>Wij bouwen starke mensen. En wij brouwen starke koffie.</p>
              <p className={styles.lead}>
                Schenk een bakkie in. Thee mag ook. Leden en bedrijven vertellen wat trainen en coachen bij STARK! in
                Hardenberg oplevert. Onze coaches leggen uit hoe het werkt. Elke maand komt er een verhaal bij.
              </p>
            </div>

            <a className={styles.feature} href={`/verhalen/${nieuwste.slug}`}>
              <span className={styles.featureStage}>
                <span className={styles.featureShot}>
                  <span className={styles.featureFrame}>
                    <StarkImage
                      src={nieuwste.foto}
                      alt=""
                      fill
                      priority
                      hoverColor
                      sizes="(min-width: 900px) 560px, 100vw"
                      className={styles.photoImg}
                    />
                  </span>
                  <span className={styles.featureCap}>
                    <LeestijdMark tijd={leestijd(nieuwste)} className={styles.featureRead} direct />
                  </span>
                  <span className={`${styles.tape} ${styles.tapeFeature}`}>{maandLabel(nieuwste.datum)}</span>
                </span>
              </span>
              <span className={styles.featureCopy}>
                <h2 className={`stark-h2 ${styles.featureTitle}`}>{nieuwste.titel}</h2>
                {nieuwste.overzicht ? <p className={styles.featureLine}>{nieuwste.overzicht}</p> : null}
                <span className={styles.featureBtn}>Lees het verhaal →</span>
              </span>
            </a>

            {rest.length > 0 ? (
              <ul className={`${styles.rest} ${restKlas}`}>
                {rest.map((verhaal, index) => (
                  <li key={verhaal.slug}>
                    <OverzichtTegel verhaal={verhaal} index={index} />
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <section className={`${styles.doubt} ${STARK_GRAIN}`} aria-label="Jij zet de stappen. Wij lopen naast je.">
            <div className={styles.doubtInner}>
              <div className={styles.doubtCopy}>
                <h2 className={`stark-h2 ${styles.doubtTitle} ${styles.closeTitle}`}>
                  Jij zet de stappen. <br className={styles.closeBreak} />
                  Wij lopen naast je.
                </h2>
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
            </div>
          </section>
        </div>
      </main>
      <Footer variant="light" />
    </>
  )
}
