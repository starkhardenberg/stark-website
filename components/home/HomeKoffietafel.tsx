import HandScript from '@/components/home/HandScript'
import HomeVerhaalStapel, { type StapelKaart } from '@/components/home/HomeVerhaalStapel'
import KoffieKopje, { koffieKopjeReady } from '@/components/home/KoffieKopje'
import { bestaandBeeld, stapelVerhalen, voornaamVan, type Verhaal } from '@/lib/verhalen'
import styles from './HomeKoffietafel.module.css'

function kaartVan(verhaal: Verhaal): StapelKaart {
  const naam = voornaamVan(verhaal.verteller)
  const programma = (verhaal.kaartprogramma || verhaal.programma).replaceAll('1-op-1', '1\u2011op\u20111')
  return {
    slug: verhaal.slug,
    href: `/verhalen/${verhaal.slug}`,
    naam,
    quote: verhaal.kaartquote || verhaal.uitspraak,
    foto: verhaal.kaartfoto || verhaal.foto,
    label: `${naam} · ${programma}`,
    alt: verhaal.kaartalt || naam,
  }
}

export default function HomeKoffietafel() {
  const kaarten = stapelVerhalen().map(kaartVan)
  if (kaarten.length === 0) return null

  const handschrift = bestaandBeeld(['/images/handschrift-voor-bij-de-koffie-v3.png'])
  const koffie = koffieKopjeReady()

  return (
    <section className={styles.section} aria-labelledby="koffietafel-titel">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h2 id="koffietafel-titel" className={styles.title}>
            Starke
            <span className={styles.titleLine}>verhalen</span>
          </h2>

          {handschrift || koffie ? (
            <div className={styles.marks}>
              {handschrift ? (
                <span className={styles.scriptWrap}>
                  <HandScript
                    src={handschrift}
                    label="voor bij de koffie"
                    width={266}
                    height={53}
                    rotate={-2}
                  />
                </span>
              ) : null}
              {koffie ? <KoffieKopje className={styles.cup} /> : null}
            </div>
          ) : null}

          <p className={styles.brew}>Schenk een bakkie in. Thee mag ook.</p>
          <p className={styles.body}>
            Leden en bedrijven vertellen wat trainen en coachen bij STARK! oplevert. Onze coaches leggen uit hoe
            het werkt. Elke maand komt er een verhaal bij.
          </p>
        </div>

        <HomeVerhaalStapel kaarten={kaarten} />
      </div>
    </section>
  )
}
