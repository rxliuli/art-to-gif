import { createReviewPrompt } from '@extport/sdk/review'

export const FEEDBACK_URL = 'https://discord.gg/gFhKUthc88'

export const reviewPrompt = createReviewPrompt({
  urls: {
    chrome:
      'https://chromewebstore.google.com/detail/ieaaafobhbfkdamlidcookclikabngok/reviews',
    edge: 'https://microsoftedge.microsoft.com/addons/detail/mhkdchgbgfefbcgajfihdonajafhckan',
    firefox:
      'https://addons.mozilla.org/en-US/firefox/addon/art-to-gif/reviews/',
    safari: 'https://apps.apple.com/app/id6756991514?action=write-review',
  },
  minInstallDays: 0,
  minActions: 1,
})
