export const WORKSHOP_ADEMHALING = 'kracht-van-ademhaling'

/** Workshopdagen. Een datum verdwijnt op de dag zelf. */
export const WORKSHOP_ADEMDAGEN: readonly string[] = [
  '2027-02-06',
  '2027-05-01',
  '2027-09-18',
  '2027-11-13',
]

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

/**
 * Zichtbaar zolang de workshopdag nog niet is aangebroken.
 * Op de dag zelf is de datum weg.
 */
export function visibleWorkshopDates(today: string): string[] {
  return WORKSHOP_ADEMDAGEN.filter((datum) => datum > today)
}

function utcNoon(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day, 12))
}

/** "zaterdag 6 februari" */
export function formatWorkshopLabel(iso: string): string {
  const [, month, day] = iso.split('-').map(Number)
  const weekday = new Intl.DateTimeFormat('nl-NL', {
    timeZone: 'UTC',
    weekday: 'long',
  }).format(utcNoon(iso))
  return `${weekday} ${day} ${MONTHS[month - 1]}`
}

export function workshopAanmeldBericht(iso: string): string {
  return `Hoi Yvonne! Ik wil graag meedoen met de workshop de Kracht van Ademhaling op ${formatWorkshopLabel(iso)}. Mijn naam is`
}

export function workshopUitnodiging(iso: string): string {
  const label = formatWorkshopLabel(iso)
  const kop = label.charAt(0).toUpperCase() + label.slice(1)
  return `Zelf voelen wat je adem kan? ${kop} is de volgende workshop de Kracht van Ademhaling, van 9.00 tot 12.00 uur.`
}
