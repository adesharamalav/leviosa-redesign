import type { ChatIntent } from '@/types/chat'

interface Keyword {
  text: string
  weak: boolean
  phrase: boolean
}

export interface KeywordEntry {
  intent: string
  keywords: Keyword[]
}

/**
 * Lower-cases and folds Icelandic letters to ASCII so "Sjúkratryggingar", "sjukratryggingar"
 * and "SJÚKRATRYGGINGAR" all match, and users can type without Icelandic characters.
 */
export function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/þ/g, 'th')
    .replace(/ð/g, 'd')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/**
 * Merges the keywords of every language by intent id, so a question typed in English
 * is still understood while the site is in Icelandic (and the other way round).
 */
export function buildKeywordIndex(...sources: ChatIntent[][]): KeywordEntry[] {
  const byIntent = new Map<string, Keyword[]>()
  for (const intents of sources) {
    for (const intent of intents) {
      const list = byIntent.get(intent.id) ?? []
      for (const raw of intent.keywords) {
        const weak = raw.startsWith('~')
        const text = normalize(weak ? raw.slice(1) : raw)
        if (text) list.push({ text, weak, phrase: text.includes(' ') })
      }
      byIntent.set(intent.id, list)
    }
  }
  return [...byIntent].map(([intent, keywords]) => ({ intent, keywords }))
}

/**
 * Scores each intent and returns the best one, or null when nothing matches.
 * - Words of 4+ letters match as prefixes, which covers Icelandic inflection ("reikning" → "reikningar").
 * - Shorter words must match a whole word ("hi" doesn't match "this").
 * - Longer (more specific) keywords count for more; weak keywords count 1.
 */
export function matchIntent(input: string, index: KeywordEntry[]): string | null {
  const text = normalize(input)
  if (!text) return null
  const padded = ` ${text}`
  const tokens = text.split(' ')

  let best: string | null = null
  let bestScore = 0
  for (const entry of index) {
    let score = 0
    for (const keyword of entry.keywords) {
      const hit = keyword.phrase
        ? padded.includes(` ${keyword.text}`)
        : keyword.text.length >= 4
          ? tokens.some((token) => token.startsWith(keyword.text))
          : tokens.includes(keyword.text)
      if (hit) score += keyword.weak ? 1 : keyword.text.length
    }
    if (score > bestScore) {
      best = entry.intent
      bestScore = score
    }
  }
  return best
}
