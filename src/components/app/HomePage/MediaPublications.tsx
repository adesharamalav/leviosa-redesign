import { useRef } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { SectionHeading } from '@/components/app/shared/SectionHeading'
import { useLanguage } from '@/context/language/useLanguage'
import { cn } from '@/lib/utils'

/**
 * Live "Media and publications" carousel, rebuilt without a carousel library: a native
 * scroll-snap list (swipe, trackpad and keyboard scrolling work for free) with prev/next buttons.
 * Article photos as on live, but as small lazy-loaded WebPs (about 110 KB for all eight instead of ~1 MB of PNGs).
 * The photo is decorative (alt=""): the title says what the article is. Each title carries its own `lang`
 * so screen readers pronounce Icelandic and English titles correctly. Fixed from live: the
 * "workeres" typo and the "Read Article" label on a video.
 */
export function MediaPublications() {
  const { t } = useLanguage()
  const media = t.home.media
  const listRef = useRef<HTMLUListElement>(null)

  const scrollByCards = (direction: 1 | -1) => {
    const list = listRef.current
    if (!list) return
    list.scrollBy({ left: direction * Math.min(list.clientWidth, 640), behavior: 'smooth' })
  }

  return (
    <section id="media" aria-labelledby="media-title" className="overflow-hidden bg-lavender py-20 sm:py-28">
      <div className="container-page">
        <SectionHeading
          id="media-title"
          titleStart={media.titleStart}
          titleHighlight={media.titleHighlight}
          highlightColour="peach"
          description={media.description}
        />

        <div className="mb-6 flex justify-end gap-2">
          {([-1, 1] as const).map((direction) => (
            <button
              key={direction}
              type="button"
              onClick={() => scrollByCards(direction)}
              className="grid size-12 place-items-center rounded-full bg-primary text-white transition-colors hover:bg-primary-hover"
            >
              {direction === -1 ? (
                <ArrowLeft className="size-5" aria-hidden="true" />
              ) : (
                <ArrowRight className="size-5" aria-hidden="true" />
              )}
              <span className="sr-only">{direction === -1 ? media.prev : media.next}</span>
            </button>
          ))}
        </div>

        <ul
          ref={listRef}
          aria-label={media.listLabel}
          className="-mx-2 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-2 pt-2 pb-8 [scrollbar-width:thin]"
        >
          {media.items.map((item) => (
            <li key={item.href} className="w-[288px] shrink-0 snap-start">
              <article className="relative flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-card">
                <img
                  src={item.image}
                  alt=""
                  width={512}
                  height={320}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full bg-lavender object-cover"
                />
                <div className="flex flex-1 flex-col p-6">
                  <p className="mb-1 font-serif text-[15px] text-primary">
                    {item.publication} · {item.year}
                  </p>
                  <h3 lang={item.lang} className="mb-6 text-[23px]">
                    {item.title}
                  </h3>
                  <a
                    href={item.href}
                    className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'mt-auto self-start')}
                  >
                    {item.type === 'video' ? media.watchLabel : media.readLabel}
                    <ExternalLink aria-hidden="true" />
                    <span className="sr-only">
                      : {item.title} ({media.external})
                    </span>
                  </a>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
