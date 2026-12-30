import type { DemoFormData } from '@/types/demoRequest'

export class DemoRequestError extends Error {}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Mock API: no backend exists (brief §4D). Swap the body for a real `fetch` later;
 * callers only depend on the Promise contract.
 */
export async function submitDemoRequest(
  _data: DemoFormData,
  options: { simulateError?: boolean } = {},
): Promise<{ reference: string }> {
  await wait(1600)
  if (options.simulateError || !navigator.onLine) {
    throw new DemoRequestError('Demo request failed (simulated)')
  }
  return { reference: `LEV-${Math.random().toString(36).slice(2, 8).toUpperCase()}` }
}
