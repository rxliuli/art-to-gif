import { useReviewPrompt } from '@extport/sdk/react'
import { StarIcon, XIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { FEEDBACK_URL, reviewPrompt } from '@/lib/review'

export function ReviewPrompt() {
  const { visible, reviewUrl } = useReviewPrompt(reviewPrompt)

  if (!visible || !reviewUrl) {
    return null
  }

  return (
    <div className="@container mb-6">
      <div
        role="region"
        aria-label="Review Art to GIF"
        className="bg-card text-card-foreground relative flex flex-col gap-3 rounded-lg border px-4 py-3 @lg:flex-row @lg:items-center @lg:justify-between"
      >
        <div className="flex min-w-0 items-start gap-3 pr-8 @lg:pr-0">
          <StarIcon
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-amber-500"
          />
          <div className="min-w-0 text-sm">
            <p className="font-medium leading-tight">Enjoying Art to GIF?</p>
            <p className="text-muted-foreground mt-0.5 leading-relaxed [text-wrap:pretty]">
              Built and maintained by an indie developer. If Art to GIF helped
              protect your artwork on X, a quick store review really helps!
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 pl-8 @lg:pl-0">
          <Button
            size="sm"
            className="min-h-8 pointer-coarse:min-h-11"
            asChild
          >
            <a
              href={reviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => void reviewPrompt.markReviewed()}
            >
              Leave a Review
            </a>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="min-h-8 pointer-coarse:min-h-11"
            asChild
          >
            <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer">
              Send Feedback
            </a>
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => void reviewPrompt.snooze()}
            aria-label="Close review prompt"
            title="Close"
            className="absolute top-2 right-2 pointer-coarse:size-11 @lg:static"
          >
            <XIcon aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
