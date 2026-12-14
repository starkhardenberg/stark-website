import { bestaandBeeld } from '@/lib/verhalen'
import styles from './KoffieKopje.module.css'

const KOP = '/images/tekening-koffie-kop.png'
const DAMP = '/images/tekening-koffie-damp.png'

export function koffieKopjeReady() {
  return Boolean(bestaandBeeld([KOP]) && bestaandBeeld([DAMP]))
}

export default function KoffieKopje({ className = '' }: { className?: string }) {
  const kop = bestaandBeeld([KOP])
  const damp = bestaandBeeld([DAMP])
  if (!kop || !damp) return null

  return (
    <div className={`${styles.wrap} ${className}`.trim()} aria-hidden>
      <img src={kop} alt="" className={styles.kop} />
      <img src={damp} alt="" className={styles.damp} />
      <img src={damp} alt="" className={`${styles.damp} ${styles.dampDelay}`} />
    </div>
  )
}