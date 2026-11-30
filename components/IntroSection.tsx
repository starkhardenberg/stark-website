import { CTA_KENNISMAKING_LABEL, hrefKennismaking } from '@/lib/contact'
import { STARK_CTA, STARK_CTA_ROW, STARK_CTA_PRIMARY } from '@/lib/stark-cta'
import IntroClose from '@/components/IntroClose'
import HandScript from '@/components/home/HandScript'
import IntroHeading from '@/components/home/IntroHeading'
import styles from './IntroSection.module.css'

const PARAGRAPHS = [
  'Wij trainen veerkracht: opstaan, en blijven staan. In je lijf en in je kop.',
  'Bij STARK! werk je aan een sterk en fit lijf, met krachttraining en conditie. Zandzakken, sleetjes en stangen, in een kleine groep, met een coach naast je. Van kinderen van vijf tot mensen in de tachtig. Zodat je lijf aankan wat je vraagt, en je jezelf zo lang mogelijk kunt redden.',
  'En je traint je kop. Jij zegt wat je wilt. Wij laten je zien waar je jezelf in de weg zit. Zo leer je het te doen. En te blijven doen. Wat er ook op je pad komt, jij krijgt voor elkaar wat je wilt.',
  'Dat doen we met jou persoonlijk. En met bedrijven: met leiders, hun teams en de mensen op de vloer.',
]

export default function IntroSection() {
  return (
    <section className={`${styles.intro} ${styles.home}`} aria-label="Introductie STARK!">
      <div className={`${styles.inner} ${styles.homeIntro}`}>
        <HandScript
          src="/images/handschrift-mooi-daj-dr-bint.png"
          label="Mooi da'j d'r bint"
          width={250}
          height={42}
          rotate={-3}
        />
        <IntroHeading />
        <p className={`starkSectionMeta ${styles.homeMeta}`}>
          Trainen en coachen · Sinds 2013 in Hardenberg
        </p>
        <div className={styles.homeProse}>
          {PARAGRAPHS.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <IntroClose
          align="start"
          outline="second"
          line1="Een schop onder je kont"
          line2="terwijl we je hand vasthouden"
        />

        <div className={`${styles.ctaRow} ${styles.ctaRowProminent} ${STARK_CTA_ROW}`}>
          <a href={hrefKennismaking} className={`${styles.cta} ${styles.ctaFilled} ${STARK_CTA} ${STARK_CTA_PRIMARY}`}>
            {CTA_KENNISMAKING_LABEL}
            <span aria-hidden>→</span>
          </a>
          <a href="#aanbod" className={`${styles.cta} ${styles.ctaRoutes}`}>
            Bekijk de routes
            <span aria-hidden>→</span>
          </a>
        </div>
      </div>
    </section>
  )
}
