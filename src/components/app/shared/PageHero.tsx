import { m } from 'framer-motion'
import { Scribble } from '@/components/app/shared/Scribble'
import { fadeUp, staggerChildren } from '@/lib/motion'

interface PageHeroProps {
  id: string
  titleStart: string
  /** The word that gets the mint scribble */
  titleHighlight: string
  paragraphs: string[]
  image: { src: string; alt: string; width: number; height: number }
}

/**
 * The live site's sub-page hero (/story, /team): serif title with the scribble and intro text
 * on the left, a rounded photo on the right on a lavender block that runs up behind the header.
 * The photo isn't animated: it's the largest element on the page, so it should paint immediately.
 */
export function PageHero({ id, titleStart, titleHighlight, paragraphs, image }: PageHeroProps) {
  return (
    <section aria-labelledby={id} className="relative pt-8 pb-20 sm:pt-12 lg:pb-28">
      <div
        aria-hidden="true"
        className="absolute -top-20 right-0 bottom-0 left-[58%] hidden rounded-bl-lg bg-lavender lg:block"
      />
      <div className="container-page relative grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <m.div variants={staggerChildren(0.08)} initial="hidden" animate="show">
          <m.h1 variants={fadeUp} id={id} className="mb-8 text-[42px] sm:text-6xl lg:text-[70px]">
            {titleStart}
            <Scribble colour="mint" line="cross">
              {titleHighlight}
            </Scribble>
          </m.h1>
          {paragraphs.map((paragraph) => (
            <m.p key={paragraph} variants={fadeUp} className="mb-5 max-w-[44ch] text-lg leading-[1.5]">
              {paragraph}
            </m.p>
          ))}
        </m.div>
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          fetchPriority="high"
          decoding="async"
          className="h-auto w-full rounded-lg bg-lavender object-cover shadow-card"
        />
      </div>
    </section>
  )
}
