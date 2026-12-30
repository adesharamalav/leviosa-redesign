import { ArrowRight } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { isReviewMode } from '@/lib/reviewMode'
import { Placeholder } from '@/components/app/shared/Placeholder'
import { Reveal } from '@/components/app/shared/Reveal'
import { useLanguage } from '@/context/language/useLanguage'
import { TeamMemberCard } from './TeamMemberCard'

/**
 * Live "The Leviosa Team" section: centred title with "Contact us" beside it, and the member
 * cards in a row with the middle card raised (desktop). Members are copied from leviosa.is/team
 * and marked for confirmation, since that page dates from 2024.
 */
export function TeamMembers() {
  const { t } = useLanguage()
  const members = t.team.members

  return (
    <section aria-labelledby="members-title" className="bg-lavender py-20 sm:py-28">
      <div className="container-page">
        <div className="mb-14 grid items-center justify-items-center gap-6 lg:mb-20 lg:grid-cols-[1fr_auto_1fr]">
          <h2 id="members-title" className="text-center text-4xl sm:text-5xl lg:col-start-2 lg:text-[60px]">
            {members.title}
          </h2>
          <a href={members.contactHref} className={buttonVariants({ className: 'lg:justify-self-end' })}>
            {members.contact}
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
        {isReviewMode && (
          <p className="-mt-8 mb-14 text-center lg:-mt-12 lg:mb-20">
            <Placeholder>{members.source}</Placeholder>
          </p>
        )}
        <ul className="mx-auto grid max-w-[1000px] gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {members.items.map((member, index) => (
            <Reveal as="li" key={member.name} delay={index * 0.08} className="lg:[&:nth-child(3n+2)]:-translate-y-6">
              <TeamMemberCard member={member} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
