import HandScript from './HandScript'
import styles from './HomeRoutes.module.css'

const FRAMES = [
  '1,4 7,1 94,2 99,5 97,96 5,99 0,93',
  '2,2 96,0 100,7 98,97 4,95 0,88',
  '0,6 9,1 100,3 99,93 3,99 1,90',
]

const ROUTES = [
  {
    id: 'trainen',
    script: '/images/handschrift-van-een-v2.png',
    scriptLabel: 'van een',
    scriptWidth: 164,
    scriptHeight: 36,
    scriptRotate: -4,
    lines: ['Stark', 'lijf'],
    photo: '/images/foto-home-route-trainen.jpg',
    alt: 'Deelnemer met een zandzak in de zaal van STARK!, gezicht en zak in beeld',
    position: '62% 28%',
    tilt: -1.2,
    href: '/trainen',
    link: 'Trainen',
    place: 'sideRight',
  },
  {
    id: 'coaching',
    script: '/images/handschrift-tot-een-v2.png',
    scriptLabel: 'tot een',
    scriptWidth: 146,
    scriptHeight: 42,
    scriptRotate: 3.2,
    lines: ['Starke', 'kop'],
    photo: '/images/foto-coaching-impact.png',
    alt: 'Coach en deelneemster in gesprek in de zaal van STARK!',
    position: 'center 22%',
    tilt: 1.4,
    href: '/coaching',
    link: 'Coaching',
    place: 'sideLeft',
  },
  {
    id: 'zakelijk',
    script: '/images/handschrift-tot-een-b-v2.png',
    scriptLabel: 'tot een',
    scriptWidth: 150,
    scriptHeight: 41,
    scriptRotate: -2.4,
    lines: ['Stark', 'bedrijf'],
    photo: '/images/foto-home-route-zakelijk.jpg',
    alt: 'Vijf mensen trainen samen in de zaal van STARK!',
    position: 'center 42%',
    tilt: -0.8,
    href: '/zakelijk',
    link: 'Zakelijk',
    place: 'lowLeft',
  },
] as const

export default function HomeRoutes() {
  return (
    <div className={styles.routes}>
      {ROUTES.map((route, index) => (
        <article key={route.id} className={`${styles.route} ${styles[route.place]}`}>
          <HandScript
            src={route.script}
            label={route.scriptLabel}
            width={route.scriptWidth}
            height={route.scriptHeight}
            rotate={route.scriptRotate}
          />
          <div className={styles.shot}>
            <div className={styles.tilt} style={{ transform: `rotate(${route.tilt}deg)` }}>
              <img
                className={styles.photo}
                src={route.photo}
                alt={route.alt}
                style={{ objectPosition: route.position }}
              />
              <svg className={styles.frame} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                <polygon
                  points={FRAMES[index]}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
            <h3 className={styles.word}>
              {route.lines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h3>
          </div>
          <a className={styles.link} href={route.href}>
            {route.link} <span aria-hidden>→</span>
          </a>
        </article>
      ))}
    </div>
  )
}
