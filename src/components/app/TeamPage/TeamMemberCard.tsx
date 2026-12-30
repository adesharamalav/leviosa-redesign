import { useLanguage } from '@/context/language/useLanguage'
import { format } from '@/lib/utils'

export interface TeamMember {
  name: string
  role: string
  bio: string
  photo: string
  linkedin: string
}

/** Live team card: photo, round LinkedIn button, name and role in Le Monde, short bio. */
export function TeamMemberCard({ member }: { member: TeamMember }) {
  const { t } = useLanguage()
  const labels = t.team.members

  return (
    <article className="h-full rounded-lg bg-white px-6 pt-8 pb-10 shadow-card">
      <div className="mb-6 flex items-start justify-between gap-4">
        {/* The name is right below, so the photo is decorative for screen readers */}
        <img
          src={member.photo}
          alt=""
          width={88}
          height={88}
          loading="lazy"
          decoding="async"
          className="size-22 rounded-md bg-lavender object-cover"
        />
        <a
          href={member.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${format(labels.linkedinLabel, { name: member.name })} ${labels.external}`}
          className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-medium text-white no-underline transition-colors hover:bg-primary-hover"
        >
          <span aria-hidden="true">in</span>
        </a>
      </div>
      <h3 className="text-[23px] leading-tight">
        {member.name}
        <span className="mt-1 block text-primary">{member.role}</span>
      </h3>
      <p className="mt-4 text-[15px] leading-relaxed">{member.bio}</p>
    </article>
  )
}
