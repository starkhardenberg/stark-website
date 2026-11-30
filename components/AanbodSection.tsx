import Uitroepteken from '@/components/Uitroepteken'
import HomeRoutes from '@/components/home/HomeRoutes'
import { STARK_GRAIN } from '@/lib/stark-grain'
import styles from './AanbodSection.module.css'

export default function AanbodSection() {
  return (
    <section className={`${styles.aanbod} ${STARK_GRAIN}`} id="aanbod">
      <Uitroepteken variant="background" />
      <div className={styles.inner}>
        <h2 className={styles.sectionTitle}>
          <span className={styles.titleLine}>Drie routes,</span>
          <span className={`${styles.titleLine} ${styles.titleLineEen}`}>één adres</span>
        </h2>
        <HomeRoutes />
      </div>
    </section>
  )
}
