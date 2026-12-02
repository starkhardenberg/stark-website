import SamenStarkPage from '@/components/dienst/SamenStarkPage'
import { pageMetadata } from '@/lib/open-graph'

const title = 'Samen STARK! · Gratis proefles krachttraining in Hardenberg · STARK!'
const description =
  'Train gratis een les mee bij STARK! Hardenberg. Kom alleen of neem iemand mee. Na afloop: de derde helft. Kies je les.'

export const metadata = {
  ...pageMetadata('samenStark', title, description),
  robots: { index: true, follow: true },
}

// Statisch, zoals de andere pagina's. revalidate liet deze route op de server
// opnieuw renderen, en dan erft hij de noindex van de layout. Zelfde oorzaak als /contact.
export const dynamic = 'force-static'

export default function Page() {
  return <SamenStarkPage />
}
