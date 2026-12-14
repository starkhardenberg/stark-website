import HeroSection from '@/components/HeroSection'
import IntroSection from '@/components/IntroSection'
import FilmSection from '@/components/FilmSection'
import AanbodSection from '@/components/AanbodSection'
import HomeNotes from '@/components/home/HomeNotes'
import OverSection from '@/components/OverSection'
import ResultatenSection from '@/components/ResultatenSection'
import HomeKoffietafel from '@/components/home/HomeKoffietafel'
import WijBintStark from '@/components/WijBintStark'
import Footer from '@/components/Footer'
import { pageMetadata } from '@/lib/open-graph'
import { getZichtbareVerhalen } from '@/lib/verhalen'

export const metadata = {
  ...pageMetadata(
    'home',
    'STARK! Hardenberg · sportschool en persoonlijke coaching',
    'Krachttraining en conditie in kleine groepen, en coaching in Hardenberg. Een coach naast je, sinds 2013. Plan een gratis kennismaking.',
  ),
  robots: { index: true, follow: true },
}

export default function Home() {
  const toonKoffietafel = getZichtbareVerhalen().length > 0

  return (
    <>
      <HeroSection />
      <IntroSection />
      <AanbodSection />
      <HomeNotes />
      <FilmSection />
      <OverSection />
      <ResultatenSection />
      {toonKoffietafel ? <HomeKoffietafel /> : <WijBintStark size="hero" />}
      <Footer variant="dark" />
    </>
  )
}
