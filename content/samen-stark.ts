import { amsterdamTodayIso } from './momentum-startdata'

/** Eén plek voor elke knop "Kies je les". */
export const BOOKINGS_URL = 'https://samenstark.starkhardenberg.nl'

export const SAMEN_STARK_FALLBACK = 'De volgende editie volgt snel'

export const SAMEN_STARK_HERO = '/images/samen-stark-hero.jpg'

/** Eigen verhouding van het bestand, zodat de foto niet wordt uitgerekt. */
export const SAMEN_STARK_POLAROIDS = [
  { src: '/images/samen-stark-duo-1.jpg', turn: -6, ratio: '682 / 1024' },
  { src: '/images/samen-stark-duo-2.jpg', turn: 5, ratio: '1024 / 682' },
  { src: '/images/samen-stark-duo-3.jpg', turn: -3, ratio: '1024 / 682' },
] as const

/**
 * Een editie blijft staan tot en met de tweede dag.
 * De dag erna is ze weg, en de pagina pakt de eerstvolgende.
 */
export const SAMEN_STARK_EDITIONS = [
  { day1: '2027-01-12', day2: '2027-01-13' },
  { day1: '2027-09-21', day2: '2027-09-22' },
] as const

export const SAMEN_STARK_FAQ = [
  {
    question: 'Ik ken niemand bij STARK!. Kan ik komen?',
    answer: 'Ja. Meld je aan, dan koppelen wij je aan een lid.',
  },
  {
    question: 'Moet ik fit zijn?',
    answer: 'Je traint op je eigen niveau. De trainer past elke oefening aan.',
  },
  {
    question: 'Ik heb een blessure of ben wat ouder. Kan ik meedoen?',
    answer:
      'Ja. Vertel het de trainer aan het begin van de les, dan past hij of zij de oefeningen aan. Twijfel je? Neem dan vooraf even contact met ons op.',
  },
  {
    question: 'Wat voor training is het?',
    answer:
      'Krachttraining en conditie in een kleine groep, met bijvoorbeeld zandzakken, sleetjes, kettlebells en stangen.',
  },
  {
    question: 'Wat kost het?',
    answer: 'Niets. Samen STARK! is gratis.',
  },
  {
    question: 'Moet ik na afloop iets beslissen?',
    answer: 'Nee. Op de dag zelf vragen we niets van je. We bellen je pas later, om te horen hoe het was.',
  },
] as const

const MONTHS = [
  'januari',
  'februari',
  'maart',
  'april',
  'mei',
  'juni',
  'juli',
  'augustus',
  'september',
  'oktober',
  'november',
  'december',
] as const

export type SamenStarkEdition = {
  stampDays: string
  month: string
  weekday1Short: string
  weekday2Short: string
  day1: number
  day2: number
  stepChoice: string
  when1: string
  when2: string
  closeDates: string
  heroWhen: string
}

function utcNoon(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day, 12))
}

function addDays(iso: string, days: number): string {
  const next = utcNoon(iso)
  next.setUTCDate(next.getUTCDate() + days)
  const year = next.getUTCFullYear()
  const month = String(next.getUTCMonth() + 1).padStart(2, '0')
  const day = String(next.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parts(iso: string) {
  const date = utcNoon(iso)
  const weekday = new Intl.DateTimeFormat('nl-NL', {
    timeZone: 'UTC',
    weekday: 'long',
  }).format(date)
  return {
    weekday,
    day: date.getUTCDate(),
    month: MONTHS[date.getUTCMonth()],
  }
}

function cap(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

/** De eerstvolgende editie, of null als er geen meer komt. */
export function nextSamenStarkEdition(today = amsterdamTodayIso()): SamenStarkEdition | null {
  const edition = [...SAMEN_STARK_EDITIONS]
    .sort((a, b) => a.day1.localeCompare(b.day1))
    .find((item) => item.day2 >= today)
  if (!edition) return null

  const first = parts(edition.day1)
  const second = parts(edition.day2)
  const sameMonth = first.month === second.month

  return {
    stampDays: `${first.day}+${second.day}`,
    month: first.month,
    weekday1Short: first.weekday.slice(0, 2),
    weekday2Short: second.weekday.slice(0, 2),
    day1: first.day,
    day2: second.day,
    stepChoice: sameMonth
      ? `Kies ${first.weekday} ${first.day} of ${second.weekday} ${second.day} ${first.month}.`
      : `Kies ${first.weekday} ${first.day} ${first.month} of ${second.weekday} ${second.day} ${second.month}.`,
    when1: `${cap(first.weekday)} ${first.day} ${first.month}`,
    when2: `${cap(second.weekday)} ${second.day} ${second.month}`,
    closeDates: sameMonth
      ? `${first.weekday} ${first.day} en ${second.weekday} ${second.day} ${first.month}`
      : `${first.weekday} ${first.day} ${first.month} en ${second.weekday} ${second.day} ${second.month}`,
    heroWhen: sameMonth
      ? `${cap(first.weekday)} ${first.day} en ${second.weekday} ${second.day} ${first.month}`
      : `${cap(first.weekday)} ${first.day} ${first.month} en ${second.weekday} ${second.day} ${second.month}`,
  }
}

export type SamenStarkBannerDates = {
  when: string
}

/**
 * Testdatum voor de balk, alleen lokaal en op preview-deploys.
 * Op production altijd undefined, zodat een testdatum nooit live staat.
 * De browser kent deze variabele niet. De server geeft hem als prop mee.
 * Zet hem niet in een env-bestand dat meegaat; gebruik hem alleen in je eigen shell.
 */
export function samenStarkPreviewToday(): string | undefined {
  if (process.env.CONTEXT === 'production') return undefined
  const preview = process.env.SAMEN_STARK_BAR_PREVIEW?.trim()
  if (preview && /^\d{4}-\d{2}-\d{2}$/.test(preview)) return preview
  return undefined
}

/** Zichtbaar vanaf 31 dagen vóór dag 1 tot en met dag 2. Anders null. */
export function samenStarkBanner(today = amsterdamTodayIso()): SamenStarkBannerDates | null {
  const edition = [...SAMEN_STARK_EDITIONS]
    .sort((a, b) => a.day1.localeCompare(b.day1))
    .find((item) => item.day2 >= today)
  if (!edition) return null
  if (today < addDays(edition.day1, -31)) return null

  const first = parts(edition.day1)
  const second = parts(edition.day2)
  const when =
    first.month === second.month
      ? `${first.day} + ${second.day} ${first.month}`
      : `${first.day} ${first.month} + ${second.day} ${second.month}`
  return { when }
}
