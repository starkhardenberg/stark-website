import StarkImage from '@/components/StarkImage'
import styles from './OverSection.module.css'

export default function OverSection() {
  return (
    <section className={styles.over} id="over" aria-label="Wie wij zijn">
      <div className={styles.inner}>
        <header className={styles.banner}>
          <h2 className={styles.heading}>
            <span className={styles.headingLine}>Weg van huus,</span>
            <span className={styles.headingLine}>en toch thuus</span>
          </h2>
          <p className={`starkSectionMeta ${styles.label}`}>
            Een plek waar hard werken en hard lachen bij elkaar horen
          </p>
        </header>

        <div className={styles.photoWrap}>
          <StarkImage
            src="/images/team-home.jpg"
            alt="Het STARK! team, lachend voor het logo in zwart-wit"
            width={2200}
            height={1465}
            className={styles.photo}
            wrapperClassName={styles.photoBox}
            sizes="(min-width: 1024px) 520px, 100vw"
          />
        </div>

        <div className={styles.copyCol}>
          <p className={styles.body}>
            Al onze trainers begonnen ooit zelf bij STARK! De één vol enthousiasme, de ander met
            frisse tegenzin. Ze weten dus precies hoe een eerste training voelt, en hoe het is om
            jezelf tegen te komen. Daarna hebben we ze hier zelf opgeleid.
          </p>
          <p className={styles.body}>
            Acht trainers, twee eigenaren en onze Tineke, die alles doet wat je pas mist als het er
            niet is. De lijntjes zijn kort, en we weten waar je staat.
          </p>
          <p className={styles.body}>Wees welkom.</p>
        </div>

        <a className={styles.teamCta} href="/team">
          Ontmoet het hele team
          <span className={styles.teamCtaArrow} aria-hidden>
            →
          </span>
        </a>
      </div>
    </section>
  )
}
