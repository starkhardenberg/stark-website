import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseLegalMarkdown, type Inline, type LegalBlock } from '@/lib/legal-markdown'
import { magConceptVerhalenTonen } from '@/lib/site-seo'
import { WORKSHOP_ADEMHALING } from '@/content/workshop-ademhaling'

const DIR = join(process.cwd(), 'content', 'verhalen')
const SLUG_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/
const DATE = /^\d{4}-\d{2}-\d{2}$/
const SOORTEN = ['lid', 'leider', 'team', 'coach'] as const
const FIELDS = [
  'titel',
  'beschrijving',
  'verteller',
  'bedrijf',
  'plaats',
  'programma',
  'soort',
  'datum',
  'foto',
  'uitspraak',
  'pagina',
  'twijfel',
  'concept',
] as const

export type VerhaalSoort = (typeof SOORTEN)[number]

const ACCENTEN = ['mat', 'doorgestreept', 'pijl', 'zweeft', 'knop', 'oranje'] as const

export type ZijquoteType = (typeof ACCENTEN)[number]

/** Quote in de rechterkolom. Zonder accent blijft het de kale zin. */
export type Zijquote = {
  deel: string
  top: number
  tekst: string
  accent?: string
  type?: ZijquoteType
  mobiel: boolean
}

export type Verhaal = {
  slug: string
  titel: string
  /** Korte regel onder de kop. Zoekthema, ook in de paginatitel. */
  ondertitel?: string
  /** Zichtbare ondertitel. Valt terug op ondertitel. Komt niet in de paginatitel. */
  subregel?: string
  beschrijving: string
  verteller: string
  bedrijf: string
  plaats: string
  programma: string
  soort: VerhaalSoort
  datum: string
  foto: string
  uitspraak: string
  pagina: string
  twijfel: string
  /** Eén of twee zinnen over de verteller, zonder de naam ervoor. */
  wie?: string
  /** Korte regel op het overzicht, onder de titel. */
  overzicht?: string
  zijquotes: Zijquote[]
  /** Optionele workshop. Zonder dit veld blijft het verhaal zoals het was. */
  workshop?: string
  /** Optionele leestijd. Zonder dit veld volgt die uit het aantal woorden. */
  leestijd?: string
  /** Quote op de polaroidstapel van de homepage. */
  kaartquote?: string
  /** Foto op de polaroidstapel. Valt terug op foto. */
  kaartfoto?: string
  /** Tweede deel van het kaartlabel. Valt terug op programma. */
  kaartprogramma?: string
  /** Alt-tekst van de kaartfoto. */
  kaartalt?: string
  concept: boolean
  blocks: LegalBlock[]
}

function fail(file: string, message: string): never {
  throw new Error(`${file}: ${message}`)
}

function isSoort(value: string): value is VerhaalSoort {
  return (SOORTEN as readonly string[]).includes(value)
}

function isRealDate(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

function parseZijquote(file: string, raw: string): Zijquote {
  const parts = raw.split(' | ')
  if (parts.length !== 6) {
    fail(file, 'zijquote heeft zes delen nodig: kop | afstand | type | accent | mobiel | tekst')
  }
  const [deel, topRaw, typeRaw, accentRaw, mobielRaw, tekst] = parts.map((part) => part.trim())
  if (!/^\d+$/.test(topRaw)) fail(file, 'zijquote afstand moet een getal in pixels zijn')
  if (deel.length === 0 || tekst.length === 0) fail(file, 'zijquote mist een kop of tekst')
  if (mobielRaw !== 'ja' && mobielRaw !== 'nee') fail(file, 'zijquote mobiel moet ja of nee zijn')
  const type = typeRaw.length === 0 ? undefined : typeRaw
  const accent = accentRaw.length === 0 ? undefined : accentRaw
  if (type && !(ACCENTEN as readonly string[]).includes(type)) {
    fail(file, 'zijquote type moet mat, doorgestreept, pijl, zweeft, knop, oranje of leeg zijn')
  }
  if (Boolean(type) !== Boolean(accent)) fail(file, 'zijquote accent en type horen bij elkaar')
  if (accent && !tekst.includes(accent)) fail(file, `zijquote accent "${accent}" staat niet in de tekst`)
  return {
    deel,
    top: Number(topRaw),
    tekst,
    accent,
    type: type as ZijquoteType | undefined,
    mobiel: mobielRaw === 'ja',
  }
}

function parseFile(file: string, source: string): Verhaal {
  const text = source.replace(/\r\n/g, '\n')
  if (!text.startsWith('---\n')) fail(file, 'het blok bovenaan ontbreekt')
  const end = text.indexOf('\n---\n', 4)
  if (end === -1) fail(file, 'het blok bovenaan is niet afgesloten')

  const data: Record<string, string> = {}
  const zijquoteRegels: string[] = []
  for (const line of text.slice(4, end).split('\n')) {
    if (line.trim() === '') continue
    const colon = line.indexOf(':')
    if (colon === -1) fail(file, `regel zonder dubbele punt: ${line}`)
    const key = line.slice(0, colon).trim()
    const value = line.slice(colon + 1).trim()
    if (key === 'zijquote') {
      zijquoteRegels.push(value)
      continue
    }
    data[key] = value
  }

  for (const key of FIELDS) {
    if (!(key in data)) fail(file, `veld ontbreekt: ${key}`)
  }

  if (data.beschrijving.length === 0) fail(file, 'beschrijving is leeg')
  if (data.beschrijving.length > 155) {
    fail(file, `beschrijving is ${data.beschrijving.length} tekens, maximaal 155`)
  }
  if (!isSoort(data.soort)) fail(file, 'soort moet lid, leider, team of coach zijn')
  if (!DATE.test(data.datum) || !isRealDate(data.datum)) fail(file, 'datum moet JJJJ-MM-DD zijn')
  if (!data.foto.startsWith('/images/') || data.foto.includes('..')) {
    fail(file, 'foto moet een pad in /images/ zijn')
  }
  if (data.kaartfoto && (!data.kaartfoto.startsWith('/images/') || data.kaartfoto.includes('..'))) {
    fail(file, 'kaartfoto moet een pad in /images/ zijn')
  }
  if (!data.pagina.startsWith('/')) fail(file, 'pagina moet met / beginnen')
  if (data.concept !== 'true' && data.concept !== 'false') fail(file, 'concept moet true of false zijn')
  if (data.workshop && data.workshop !== WORKSHOP_ADEMHALING) {
    fail(file, `workshop moet ${WORKSHOP_ADEMHALING} zijn`)
  }
  if (data.leestijd && !(data.leestijd in LEESTIJD_BEELD)) {
    fail(file, 'leestijd moet één espresso, één bak koffie of twee bakjes koffie zijn')
  }

  for (const key of ['titel', 'verteller', 'plaats', 'programma', 'uitspraak'] as const) {
    if (data[key].length === 0) fail(file, `${key} is leeg`)
  }

  return {
    slug: file.slice(0, -3),
    titel: data.titel,
    beschrijving: data.beschrijving,
    verteller: data.verteller,
    bedrijf: data.bedrijf,
    plaats: data.plaats,
    programma: data.programma,
    soort: data.soort,
    datum: data.datum,
    foto: data.foto,
    uitspraak: data.uitspraak,
    pagina: data.pagina,
    twijfel: data.twijfel,
    ondertitel: data.ondertitel?.trim() || undefined,
    subregel: data.subregel?.trim() || undefined,
    wie: data.wie?.trim() || undefined,
    overzicht: data.overzicht?.trim() || undefined,
    zijquotes: zijquoteRegels.map((regel) => parseZijquote(file, regel)),
    workshop: data.workshop?.trim() || undefined,
    leestijd: data.leestijd?.trim() || undefined,
    kaartquote: data.kaartquote?.trim() || undefined,
    kaartfoto: data.kaartfoto?.trim() || undefined,
    kaartprogramma: data.kaartprogramma?.trim() || undefined,
    kaartalt: data.kaartalt?.trim() || undefined,
    concept: data.concept === 'true',
    blocks: parseLegalMarkdown(text.slice(end + 5).trim()),
  }
}

/** Titel voor Google, Open Graph en de artikel-JSON-LD. */
export function verhaalKop(verhaal: Pick<Verhaal, 'titel' | 'ondertitel'>) {
  const ondertitel = verhaal.ondertitel?.trim()
  if (!ondertitel) return `${verhaal.titel} — STARK! Hardenberg`
  const klein = ondertitel.charAt(0).toLowerCase() + ondertitel.slice(1)
  return `${verhaal.titel}: ${klein} — STARK! Hardenberg`
}

export function getVerhalen(): Verhaal[] {
  const files = readdirSync(DIR).filter((file) => file.endsWith('.md'))
  const verhalen = files.map((file) => {
    if (!SLUG_FILE.test(file)) {
      fail(file, 'bestandsnaam moet een slug zijn, bijvoorbeeld overmaat-draagkracht.md')
    }
    return parseFile(file, readFileSync(join(DIR, file), 'utf8'))
  })

  return verhalen.sort((a, b) => b.datum.localeCompare(a.datum) || a.slug.localeCompare(b.slug))
}

/** Zonder concept. Voor de sitemap, ook lokaal. */
export function getGepubliceerdeVerhalen(): Verhaal[] {
  return getVerhalen().filter((verhaal) => !verhaal.concept)
}

/** Nieuwste gepubliceerde verhalen voor de stapel op de homepage. Maximaal vijf. */
export function stapelVerhalen(): Verhaal[] {
  return getGepubliceerdeVerhalen().slice(0, 5)
}

/** Concepten alleen waar magConceptVerhalenTonen() dat toestaat. */
export function getZichtbareVerhalen(): Verhaal[] {
  const verhalen = getVerhalen()
  if (magConceptVerhalenTonen()) return verhalen
  return verhalen.filter((verhaal) => !verhaal.concept)
}

export function getZichtbaarVerhaal(slug: string): Verhaal | undefined {
  return getZichtbareVerhalen().find((verhaal) => verhaal.slug === slug)
}

export function afsluiterKnop(soort: VerhaalSoort): { href: string; label: string } {
  if (soort === 'team') {
    return {
      href: 'https://proefopdesom.starkhardenberg.nl',
      label: 'Kom naar De Proef op de Som',
    }
  }

  return {
    href: 'https://kennismaken.starkhardenberg.nl',
    label: 'Plan een kennismaking',
  }
}

export function voornaamVan(verteller: string) {
  const comma = verteller.indexOf(',')
  return (comma === -1 ? verteller : verteller.slice(0, comma)).trim()
}

const MAAND_AFKORTING = ['JAN', 'FEB', 'MRT', 'APR', 'MEI', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEC'] as const

/** Maand op het plakband, bijvoorbeeld DEC 2026. */
export function maandLabel(datum: string) {
  const [jaar, maand] = datum.split('-')
  return `${MAAND_AFKORTING[Number(maand) - 1]} ${jaar}`
}

function inlineTekst(parts: Inline[]) {
  return parts.map((part) => part.text).join('')
}

function telWoorden(verhaal: Verhaal) {
  const tekst = verhaal.blocks
    .map((block) => {
      if (block.type === 'ul' || block.type === 'ol') {
        return block.items.map((item) => inlineTekst(item)).join(' ')
      }
      return inlineTekst(block.inlines)
    })
    .join(' ')
  const woorden = tekst.trim().split(/\s+/).filter(Boolean)
  return woorden.length
}

/** Handschrift per leestijd. Zelfde plaatjes op het overzicht en de verhaalpagina. */
export const LEESTIJD_BEELD: Record<string, { src: string; width: number; height: number }> = {
  'één espresso': { src: '/images/handschrift-leestijd-espresso.png', width: 1760, height: 300 },
  'één bak koffie': { src: '/images/handschrift-leestijd-bak-koffie-dun.png', width: 2052, height: 300 },
  'twee bakjes koffie': { src: '/images/handschrift-leestijd-twee-bakjes.png', width: 2576, height: 300 },
}

/** Minder dan 400 woorden, tot en met 700, of meer. Een veld leestijd gaat voor. */
export function leestijd(verhaal: Verhaal) {
  if (verhaal.leestijd) return verhaal.leestijd
  const woorden = telWoorden(verhaal)
  if (woorden < 400) return 'één espresso'
  if (woorden <= 700) return 'één bak koffie'
  return 'twee bakjes koffie'
}

/** Eerst dezelfde soort, daarna de nieuwste. Concepten, zoals het voorbeeld, blijven weg. */
export function andereVerhalen(verhaal: Verhaal) {
  const rest = getVerhalen().filter((item) => item.slug !== verhaal.slug && !item.concept)
  const zelfde = rest.filter((item) => item.soort === verhaal.soort)
  const anders = rest.filter((item) => item.soort !== verhaal.soort)
  return [...zelfde, ...anders]
}

/** Eerste pad dat in public/ staat, anders null. Zo blijft een ontbrekend bestand weg. */
export function bestaandBeeld(paden: string[]) {
  for (const pad of paden) {
    const url = pad.startsWith('/') ? pad : `/${pad}`
    if (existsSync(join(process.cwd(), 'public', url.slice(1)))) return url
  }
  return null
}
