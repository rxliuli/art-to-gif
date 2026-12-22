import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { reviewPrompt } from './review'

const DAY_MS = 24 * 60 * 60 * 1000
const T0 = Date.UTC(2026, 11, 22, 12, 0, 0)

function createMemoryArea() {
  const store: Record<string, unknown> = {}
  return {
    store,
    api: {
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
        Object.assign(store, items)
      },
      async remove(keys: string | string[]) {
        for (const k of Array.isArray(keys) ? keys : [keys]) {
          delete store[k]
        }
      },
    },
  }
}

describe('art-to-gif reviewPrompt', () => {
  let local: ReturnType<typeof createMemoryArea>
  let sync: ReturnType<typeof createMemoryArea>
  const originalBrowser = (globalThis as Record<string, unknown>).browser

  beforeEach(() => {
    local = createMemoryArea()
    sync = createMemoryArea()
    ;(globalThis as Record<string, unknown>).browser = {
      runtime: {
        id: 'ieaaafobhbfkdamlidcookclikabngok',
        getURL: (p: string) =>
          `chrome-extension://ieaaafobhbfkdamlidcookclikabngok/${p}`,
      },
      storage: {
        local: local.api,
        sync: sync.api,
      },
    }
    reviewPrompt.resetSessionCache()
  })

  afterEach(() => {
    if (originalBrowser === undefined) {
      delete (globalThis as Record<string, unknown>).browser
    } else {
      ;(globalThis as Record<string, unknown>).browser = originalBrowser
    }
  })

  it('unlocks after 1 completed conversion with minInstallDays: 0', async () => {
    await reviewPrompt.ensureInstalled(T0)
    expect((await reviewPrompt.getMeta(T0)).visible).toBe(false)

    await reviewPrompt.recordAction(T0 + 5_000)
    expect(await reviewPrompt.getMeta(T0 + 5_000)).toMatchObject({
      visible: true,
      canSnooze: true,
      actions: 1,
      browser: 'chrome',
      reviewUrl:
        'https://chromewebstore.google.com/detail/ieaaafobhbfkdamlidcookclikabngok/reviews',
    })
  })

  it('snoozes 14 days on 1st close and dismisses permanently on 2nd close', async () => {
    await reviewPrompt.ensureInstalled(T0)
    await reviewPrompt.recordAction(T0 + 1_000)

    await reviewPrompt.snooze(T0 + 2_000)
    expect((await reviewPrompt.getMeta(T0 + 13 * DAY_MS)).visible).toBe(false)
    expect((await reviewPrompt.getMeta(T0 + 15 * DAY_MS)).visible).toBe(true)

    await reviewPrompt.snooze(T0 + 15 * DAY_MS)
    expect(sync.store['extport-review-state']).toMatchObject({
      status: 'dismissed',
      snoozeCount: 2,
    })
    expect((await reviewPrompt.getMeta(T0 + 90 * DAY_MS)).visible).toBe(false)
  })

  it('resolves Edge, Firefox, and Safari store URLs', () => {
    ;(globalThis as Record<string, unknown>).browser = {
      runtime: {
        id: 'mhkdchgbgfefbcgajfihdonajafhckan',
        getURL: (p: string) =>
          `chrome-extension://mhkdchgbgfefbcgajfihdonajafhckan/${p}`,
      },
      storage: { local: local.api, sync: sync.api },
    }
    expect(reviewPrompt.getStoreReviewUrl()).toBe(
      'https://microsoftedge.microsoft.com/addons/detail/mhkdchgbgfefbcgajfihdonajafhckan',
    )
    ;(globalThis as Record<string, unknown>).browser = {
      runtime: {
        id: 'art-to-gif@rxliuli.com',
        getURL: (p: string) => `moz-extension://uuid/${p}`,
      },
      storage: { local: local.api, sync: sync.api },
    }
    expect(reviewPrompt.getStoreReviewUrl()).toBe(
      'https://addons.mozilla.org/en-US/firefox/addon/art-to-gif/reviews/',
    )
    ;(globalThis as Record<string, unknown>).browser = {
      runtime: {
        id: 'com.rxliuli.art-to-gif',
        getURL: (p: string) => `safari-web-extension://uuid/${p}`,
      },
      storage: { local: local.api, sync: sync.api },
    }
    expect(reviewPrompt.getStoreReviewUrl()).toBe(
      'https://apps.apple.com/app/id6756991514?action=write-review',
    )
  })
})
