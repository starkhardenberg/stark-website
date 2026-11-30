import SamenStarkPage from '@/components/dienst/SamenStarkPage'
import { pageMetadata } from '@/lib/open-graph'

const title = 'Samen STARK! · Gratis meetrainen als duo in Hardenberg · STARK!'
const description =
  'Neem iemand mee of kom zelf. Twee dagen gratis meetrainen bij STARK! Hardenberg, met daarna de derde helft. Meld je aan.'

export const metadata = pageMetadata('samenStark', title, description)

export const revalidate = 86400

export default function Page() {
  return <SamenStarkPage />
}
