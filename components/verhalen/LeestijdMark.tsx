import HandScript from '@/components/home/HandScript'
import { bestaandBeeld, LEESTIJD_BEELD } from '@/lib/verhalen'
import styles from '@/app/verhalen/verhalen.module.css'

const READ_H = 28

export default function LeestijdMark({
  tijd,
  className,
  direct = false,
}: {
  tijd: string
  className?: string
  direct?: boolean
}) {
  const beeld = LEESTIJD_BEELD[tijd]
  const src = beeld ? bestaandBeeld([beeld.src]) : null
  if (!src || !beeld) return <p className={styles.readFallback}>Leestijd: {tijd}</p>

  const width = Math.round((READ_H * beeld.width) / beeld.height)
  return (
    <span className={className ?? styles.readMark} style={{ ['--ratio' as string]: String(beeld.width / beeld.height) }}>
      <HandScript src={src} label={`Leestijd: ${tijd}`} width={width} height={READ_H} direct={direct} />
    </span>
  )
}
