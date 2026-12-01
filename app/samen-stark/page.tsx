import SamenStarkPage from '@/components/dienst/SamenStarkPage'
import { pageMetadata } from '@/lib/open-graph'

const title = 'Samen STARK! · Gratis proefles krachttraining in Hardenberg · STARK!'
const description =
  'Train gratis een les mee bij STARK! Hardenberg. Kom alleen of neem iemand mee. Na afloop: de derde helft. Kies je les.'

export const metadata = pageMetadata('samenStark', title, description)

export const revalidate = 86400

export default function Page() {
  return <SamenStarkPage />
}
