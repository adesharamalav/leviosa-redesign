/**
 * Review mode shows the internal markers that visitors never see: the "needs confirmation" badges
 * (<Placeholder>) and the demo form's network-error simulator. Turn it on with `?review` in the URL
 * (remembered for the browser tab) and off with `?review=off`.
 */
const STORAGE_KEY = 'leviosa.review'

function readReviewMode() {
  try {
    const param = new URLSearchParams(window.location.search).get('review')
    if (param === 'off') sessionStorage.removeItem(STORAGE_KEY)
    else if (param !== null) sessionStorage.setItem(STORAGE_KEY, '1')
    return sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export const isReviewMode = readReviewMode()
