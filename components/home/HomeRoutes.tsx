import styles from './HomeRoutes.module.css'

const ROUTES = [
  {
    id: 'trainen',
    lines: ['Stark', 'lijf'],
    photo: '/images/foto-home-route-trainen.jpg',
    alt: 'Deelnemer met een zandzak in de zaal van STARK!, gezicht en zak in beeld',
    position: '62% 28%',
    href: '/trainen',
    link: 'Trainen',
  },
  {
    id: 'coaching',
    lines: ['Starke', 'kop'],
    photo: '/images/foto-coaching-impact.png',
    alt: 'Coach en deelneemster in gesprek in de zaal van STARK!',
    position: 'center 22%',
    href: '/coaching',
    link: 'Coaching',
  },
  {
    id: 'zakelijk',
    lines: ['Stark', 'bedrijf'],
    photo: '/images/foto-home-route-zakelijk.jpg',
    alt: 'Vijf mensen trainen samen in de zaal van STARK!',
    position: 'center 42%',
    href: '/zakelijk',
    link: 'Zakelijk',
  },
] as const

export default function HomeRoutes() {
  return (
    <div className={styles.routes}>
      {ROUTES.map((route) => (
        <article key={route.id} className={styles.route}>
          <a className={styles.card} href={route.href}>
            <span className={styles.frame}>
              <img
                className={styles.photo}
                src={route.photo}
                alt={route.alt}
                style={{ objectPosition: route.position }}
              />
            </span>
            <h3 className={styles.word}>
              {route.lines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h3>
            <span className={styles.link}>
              {route.link} <span aria-hidden>→</span>
            </span>
          </a>
        </article>
      ))}
    </div>
  )
}
