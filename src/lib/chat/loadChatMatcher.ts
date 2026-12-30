/**
 * The matcher and both languages' keywords are only needed once someone types a question, so
 * they're a separate chunk: prefetched with the chat panel (hover or focus on the launcher).
 */
export const loadChatMatcher = () => import('./chatMatcher')
