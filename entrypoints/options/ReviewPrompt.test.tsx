import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { reviewPrompt } from '@/lib/review'
import { ReviewPrompt } from './ReviewPrompt'

function createMockBrowser() {
  const localStore: Record<string, unknown> = {}
  const syncStore: Record<string, unknown> = {}
  const listeners = new Set<
    (changes: Record<string, { newValue?: unknown }>, areaName: string) => void
  >()

  const makeArea = (store: Record<string, unknown>, areaName: string) => ({
    async get(keys?: string | string[] | Record<string, unknown> | null) {
      if (keys == null) return { ...store }
      const list = Array.isArray(keys)
        ? keys
        : typeof keys === 'string'
          ? [keys]
          : Object.keys(keys)
      const out: Record<string, unknown> = {}
      for (const k of list) {
        if (k in store) out[k] = store[k]
      }
      return out
    },
    async set(items: Record<string, unknown>) {
      const changes: Record<string, { newValue?: unknown }> = {}
      for (const [k, v] of Object.entries(items)) {
        store[k] = v
        changes[k] = { newValue: v }
      }
      for (const fn of listeners) fn(changes, areaName)
    },
    async remove(keys: string | string[]) {
      const changes: Record<string, { newValue?: unknown }> = {}
      for (const k of Array.isArray(keys) ? keys : [keys]) {
        delete store[k]
        changes[k] = {}
      }
      for (const fn of listeners) fn(changes, areaName)
    },
  })

  return {
    localStore,
    syncStore,
    browser: {
      runtime: {
        id: 'ieaaafobhbfkdamlidcookclikabngok',
        getURL: (p: string) =>
          `chrome-extension://ieaaafobhbfkdamlidcookclikabngok/${p}`,
      },
      storage: {
        local: makeArea(localStore, 'local'),
        sync: makeArea(syncStore, 'sync'),
        onChanged: {
          addListener: (
            fn: (
              changes: Record<string, { newValue?: unknown }>,
              areaName: string,
            ) => void,
          ) => listeners.add(fn),
          removeListener: (
            fn: (
              changes: Record<string, { newValue?: unknown }>,
              areaName: string,
            ) => void,
          ) => listeners.delete(fn),
        },
      },
    },
  }
}

describe('Art to GIF ReviewPrompt component', () => {
  let mock: ReturnType<typeof createMockBrowser>
  const originalBrowser = (globalThis as Record<string, unknown>).browser

  beforeEach(() => {
    mock = createMockBrowser()
    ;(globalThis as Record<string, unknown>).browser = mock.browser
    reviewPrompt.resetSessionCache()
  })

  afterEach(() => {
    if (originalBrowser === undefined) {
      delete (globalThis as Record<string, unknown>).browser
    } else {
      ;(globalThis as Record<string, unknown>).browser = originalBrowser
    }
  })

  it('stays hidden until 1st conversion, then renders and snoozes on close', async () => {
    const screen = await render(<ReviewPrompt />)
    expect(
      screen.container.querySelector('[aria-label="Review Art to GIF"]'),
    ).toBeNull()

    await reviewPrompt.recordAction()

    await vi.waitFor(() => {
      expect(
        screen.container.querySelector('[aria-label="Review Art to GIF"]'),
      ).not.toBeNull()
    })

    const rateLink = screen.getByRole('link', { name: 'Leave a Review' })
    await expect
      .element(rateLink)
      .toHaveAttribute(
        'href',
        'https://chromewebstore.google.com/detail/ieaaafobhbfkdamlidcookclikabngok/reviews',
      )

    await screen.getByRole('button', { name: 'Close review prompt' }).click()

    await vi.waitFor(() => {
      expect(mock.syncStore['extport-review-state']).toMatchObject({
        status: 'snoozed',
        snoozeCount: 1,
      })
      expect(
        screen.container.querySelector('[aria-label="Review Art to GIF"]'),
      ).toBeNull()
    })
  })
})
