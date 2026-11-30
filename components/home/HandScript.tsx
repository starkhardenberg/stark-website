import styles from './HandScript.module.css'

type Props = {
  src: string
  label: string
  width: number
  height: number
  rotate?: number
}

/** Zwarte inkt op doorzichtig, getoond als oranje masker. */
export default function HandScript({ src, label, width, height, rotate = 0 }: Props) {
  return (
    <span
      role="img"
      aria-label={label}
      className={styles.script}
      style={{
        width,
        height,
        transform: rotate ? `rotate(${rotate}deg)` : undefined,
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
      }}
    />
  )
}
