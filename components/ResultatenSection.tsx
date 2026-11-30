import GoogleReviewsLink from '@/components/GoogleReviewsLink'
import DienstQuoteRoster from '@/components/dienst/DienstQuoteRoster'
import { homepagePeople } from '@/components/testimonials/portrait-quotes'
import sectionStyles from '@/components/testimonials/TestimonialsSection.module.css'
import stageStyles from '@/components/testimonials/PortraitQuoteStage.module.css'

export default function ResultatenSection() {
  return (
    <DienstQuoteRoster
      id="resultaten"
      tone="dark"
      people={homepagePeople}
      intro={
        <div className={stageStyles.rosterIntro}>
          <div className={`${sectionStyles.sectionIntro} ${stageStyles.rosterIntroCenter}`}>
            <h2 className={`${sectionStyles.sectionHeading} ${sectionStyles.sectionHeadingOneLine}`}>
              Hun verhaal
            </h2>
            <p className={`starkSectionMeta starkSectionMetaOnDark ${sectionStyles.sectionMeta}`}>
              Wat mensen zeggen
            </p>
          </div>
        </div>
      }
      footer={
        <div className={stageStyles.reviewsHome}>
          <GoogleReviewsLink tone="dark" />
        </div>
      }
    />
  )
}
