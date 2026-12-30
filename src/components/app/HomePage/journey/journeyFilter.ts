import { renderAllSections } from '@/lib/deferredSections'

/** Fired by other sections ("Follow reception through one visit") to open the journey filtered to a role */
export const journeyFilterEvent = 'leviosa:journey-filter'

export function showJourneyAs(role: string) {
  // The journey is a deferred section: make sure it's on the page to hear the event
  void renderAllSections().then(() =>
    window.dispatchEvent(new CustomEvent<string>(journeyFilterEvent, { detail: role })),
  )
}
