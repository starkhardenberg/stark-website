import StarkImage from '@/components/StarkImage'
import { voornaamVan, type Verhaal } from '@/lib/verhalen'
import styles from '@/app/verhalen/verhalen.module.css'

function keepOneOnOne(text: string) {
  if (!text.includes('1-op-1')) return text
  const parts = text.split('1-op-1')
  return parts.map((part, index) => (
    <span key={index}>
      {index > 0 ? <span className={styles.keep}>1&#8209;op&#8209;1</span> : null}
      {part}
    </span>
  ))
}

export function MetaDelen({ parts }: { parts: string[] }) {
  const filled = parts.filter((part) => part.length > 0)
  return filled.map((part, index) => (
    <span key={`${index}-${part}`}>
      {index > 0 ? <span className={styles.metaDot}> · </span> : null}
      <span className={styles.metaPart}>{keepOneOnOne(part)}</span>
    </span>
  ))
}

export default function VerhaalTegel({ verhaal }: { verhaal: Verhaal }) {
  return (
    <a className={styles.tegel} href={`/verhalen/${verhaal.slug}`}>
      <span className={styles.tegelPhoto}>
        <StarkImage
          src={verhaal.foto}
          alt=""
          fill
          hoverColor
          sizes="(min-width: 1024px) 30vw, (min-width: 720px) 46vw, 100vw"
          className={`${styles.photoImg} ${styles.tegelImg}`}
        />
      </span>
      <p className={styles.tegelQuote}>{verhaal.uitspraak}</p>
      <p className={`starkSectionMeta ${styles.tegelName}`}>
        <MetaDelen parts={[voornaamVan(verhaal.verteller), verhaal.bedrijf]} />
      </p>
      <p className={`starkSectionMeta ${styles.tegelProgram}`}>
        <span className={styles.metaPart}>{keepOneOnOne(verhaal.programma)}</span>
      </p>
    </a>
  )
}
