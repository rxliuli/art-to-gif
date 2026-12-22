import { createOrOpen } from '@/lib/createOrOpen'
import { reviewPrompt } from '@/lib/review'

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(async () => {
    void reviewPrompt.ensureInstalled()
    if (import.meta.env.DEV) {
      await browser.tabs.create({
        url: browser.runtime.getURL('/options.html'),
      })
    }
  })
  browser.action.onClicked.addListener(async () => {
    await createOrOpen(browser.runtime.getURL('/options.html'))
  })
})
