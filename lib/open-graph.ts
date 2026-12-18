import type { Metadata } from 'next'
import { L1O1_META } from '@/components/dienst/leiderschap-1-op-1'
import { MAW_META } from '@/components/dienst/momentum-at-werk'
import { TRAJECT_META } from '@/components/dienst/zakelijk-traject'
import { getSiteUrl, SITE_URL } from '@/lib/site-seo'

/** Gedeelde OG-kaart (editorial split). Bron: app/opengraph-image.tsx → npm run generate:og */
export const OG_IMAGE = {
  url: '/images/og-stark-card.png',
  width: 1200,
  height: 630,
  alt: 'STARK! Hardenberg — trainen, coaching, bedrijven',
} as const

function getCanonicalUrl(path: string): string {
  return path === '/' ? getSiteUrl() : `${getSiteUrl()}${path}`
}

function buildSocialMetadata(page: keyof typeof openGraphByPage) {
  const og = openGraphByPage[page]
  const path = pagePathByKey[page]
  const url = getCanonicalUrl(path)

  return {
    openGraph: {
      title: og.title,
      description: og.description,
      locale: 'nl_NL',
      type: 'website' as const,
      url,
      siteName: 'STARK! Hardenberg',
      images: [{ ...OG_IMAGE, url: `${SITE_URL}${OG_IMAGE.url}` }],
    },
    twitter: {
      card: 'summary_large_image' as const,
      title: og.title,
      description: og.description,
      images: [`${SITE_URL}${OG_IMAGE.url}`],
    },
  }
}

/** Unieke Open Graph-metadata per pagina (checklist punt 22). */
export const openGraphByPage = {
  home: {
    title: 'STARK! Hardenberg — trainen, coaching, bedrijven',
    description:
      'Krachttraining, conditie en coaching in Hardenberg. Momentum, Impact en Momentum @ Werk. Sinds 2013.',
  },
  trainen: {
    title: 'Trainen bij STARK! — groepslessen met coaching',
    description:
      'Krachttraining en conditie in kleine groepen, met een coach naast je bij elke les. Hardenberg.',
  },
  dropIn: {
    title: 'Drop-in bij STARK! Hardenberg',
    description:
      'Eén of een paar losse lessen voor als je in de buurt bent. Je hoeft geen lid te worden. Kies een les, betaal, en je staat op de lijst.',
  },
  coaching: {
    title: 'Coaching bij STARK! — trajecten lijf en hoofd',
    description:
      'Coaching in Hardenberg: in de groep met Momentum of 1-op-1 met Impact. Je zegt wat je wilt, wij leren je het te doen en te blijven doen.',
  },
  zakelijk: {
    title: 'STARK! Wark · Leiderschap en duurzame inzetbaarheid',
    description:
      'Coaching en training voor bedrijven in Hardenberg. Leiderschap 1-op-1, Draagkracht voor jou en je team, en Momentum @ Werk voor je mensen.',
  },
  momentum: {
    title: 'Momentum · 10 weken trainen en coachen in Hardenberg · STARK!',
    description:
      '10 weken trainen en coachen in een kleine groep in Hardenberg. Voor wie weet wat er moet gebeuren en het steeds ziet wegzakken. Vaste start, vaste eindstreep.',
  },
  impact: {
    title: 'Impact bij STARK! — 12 weken 1-op-1',
    description:
      'Persoonlijk traject met startpakket, wekelijkse coaching en kleine groep. Voor wie maximale aandacht wil. Daarna door met Impact+.',
  },
  team: {
    title: 'Team STARK! Hardenberg — trainers sinds 2013',
    description:
      'Elf mensen, één aanpak. Acht trainers, twee eigenaren en Tineke. Trainers die zelf als lid begonnen. Maak kennis met het team achter STARK!',
  },
  kennismaken: {
    title: 'Kennismaken bij STARK! — gratis gesprek',
    description:
      'Loop binnen of plan een moment. Ongeveer een uur, vrijblijvend en gratis. We kijken samen wat voor jou het beste past.',
  },
  contact: {
    title: 'Contact STARK! Hardenberg — bel, app of mail',
    description:
      'Adres in Hardenberg, telefoon, WhatsApp en formulier. Je spreekt altijd een mens. Vragen over trainen, coaching of bedrijven? Stuur gerust.',
  },
  privacy: {
    title: 'Privacyverklaring — STARK! Hardenberg',
    description:
      'Welke gegevens STARK! verwerkt, waarvoor, hoe lang we ze bewaren en welke rechten je hebt.',
  },
  voorwaarden: {
    title: 'Algemene voorwaarden — STARK! Hardenberg',
    description:
      'Afspraken voor lidmaatschap, coaching en trainen bij STARK! Hardenberg, plus de huisregels.',
  },
  leiderschap: {
    title: L1O1_META.title,
    description: L1O1_META.description,
  },
  duurzameInzetbaarheid: {
    title: MAW_META.title,
    description: MAW_META.description,
  },
  draagkracht: {
    title: TRAJECT_META.title,
    description: TRAJECT_META.description,
  },
  verhalen: {
    title: 'Starke verhalen — STARK! Hardenberg',
    description:
      'Leden en bedrijven vertellen wat trainen en coachen bij STARK! in Hardenberg oplevert. Onze coaches leggen uit hoe het werkt.',
  },
  samenStark: {
    title: 'Samen STARK! · Gratis proefles krachttraining in Hardenberg · STARK!',
    description:
      'Train gratis een les mee bij STARK! Hardenberg. Kom alleen of neem iemand mee. Na afloop: de derde helft. Kies je les.',
  },
} as const satisfies Record<string, { title: string; description: string }>

const pagePathByKey: Record<keyof typeof openGraphByPage, string> = {
  home: '/',
  trainen: '/trainen',
  dropIn: '/drop-in',
  coaching: '/coaching',
  zakelijk: '/zakelijk',
  momentum: '/momentum',
  impact: '/impact',
  team: '/team',
  kennismaken: '/kennismaken',
  contact: '/contact',
  privacy: '/privacy',
  voorwaarden: '/voorwaarden',
  leiderschap: '/zakelijk/leiderschap-1-op-1',
  duurzameInzetbaarheid: '/zakelijk/duurzame-inzetbaarheid',
  draagkracht: '/zakelijk/draagkracht',
  verhalen: '/verhalen',
  samenStark: '/samen-stark',
}

export function pageMetadata(
  page: keyof typeof openGraphByPage,
  title: string,
  description: string,
): Metadata {
  const social = buildSocialMetadata(page)
  return {
    title,
    description,
    alternates: {
      canonical: getCanonicalUrl(pagePathByKey[page]),
    },
    ...social,
  }
}

/** Eén verhaal. pageMetadata gebruikt altijd de vaste deelfoto. */
export function storyMetadata(input: {
  slug: string
  title: string
  description: string
  imagePath: string
  imageAlt: string
}): Metadata {
  const path = `/verhalen/${input.slug}`
  const url = getCanonicalUrl(path)
  const imageUrl = `${SITE_URL}${input.imagePath}`

  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    openGraph: {
      title: input.title,
      description: input.description,
      locale: 'nl_NL',
      type: 'article',
      url,
      siteName: 'STARK! Hardenberg',
      images: [{ url: imageUrl, alt: input.imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      images: [imageUrl],
    },
  }
}
