import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** shadcn/ui convention: merge conditional classes and resolve Tailwind conflicts. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Replace `{key}` placeholders in a content string, e.g. format('Skref {n}', { n: 2 }). */
export function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match))
}

/** WCAG 2.x relative-luminance contrast ratio between two hex colours. */
export function contrastRatio(hexA: string, hexB: string) {
  const luminance = (hex: string) => {
    const value = hex.replace('#', '')
    const channels = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255)
    const [r, g, b] = channels.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [light, dark] = [luminance(hexA), luminance(hexB)].sort((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}
