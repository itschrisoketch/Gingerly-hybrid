'use client'

import * as React from 'react'
import { Icon } from '@/components/ui/icon'
import { cn } from '@/lib/utils'

/**
 * Feedback on the technician or specialist who did a repair.
 *
 * One entry per resolved job that had somebody assigned, newest first. The
 * scale rates the WORK, in words rather than stars — "how was the repair",
 * not a score attached to a person.
 *
 * ⚠️ NOT SENT. There is no feedback endpoint. As with the report form, the
 * entry is kept on screen after submitting and marked as not sent, so the
 * flow can be reviewed without pretending it reached anyone.
 */

const SCALE = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'] as const

export interface FeedbackJob {
  id: string
  title: string
  technician: string
  fixedLabel: string
}

export function TechnicianFeedback({ jobs }: { jobs: FeedbackJob[] }) {
  return (
    <section className="rounded-2xl border border-border bg-card">
      <header className="flex items-center gap-2 p-5 pb-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500 text-white">
          <Icon name="ThumbsUp" className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-foreground">Rate your technician</h2>
          <p className="text-sm text-muted-foreground">
            Tell your agent how the repair went, so good technicians get called back.
          </p>
        </div>
      </header>

      {jobs.length === 0 ? (
        <p className="px-5 pb-5 pt-2 text-sm text-muted-foreground">
          Once a repair is finished you can leave feedback on the technician here.
        </p>
      ) : (
        <ul className="divide-y divide-dashed divide-border px-5">
          {jobs.map((j) => (
            <FeedbackItem key={j.id} job={j} />
          ))}
        </ul>
      )}
    </section>
  )
}

function FeedbackItem({ job }: { job: FeedbackJob }) {
  const [rating, setRating] = React.useState<number | null>(null)
  const [comment, setComment] = React.useState('')
  const [sent, setSent] = React.useState(false)
  const [tried, setTried] = React.useState(false)

  return (
    <li className="space-y-3 py-4">
      <div>
        <p className="text-sm font-medium text-foreground">{job.technician}</p>
        <p className="text-xs text-muted-foreground">
          {job.title} &middot; fixed {job.fixedLabel}
        </p>
      </div>

      {sent ? (
        <div className="space-y-2 rounded-xl border border-teal-500/40 bg-teal-50 p-3 text-sm dark:bg-teal-500/10">
          <p className="flex items-center gap-2 font-medium text-foreground">
            <Icon name="CheckCircle" className="h-4 w-4 text-teal-500" />
            You rated the work &ldquo;{SCALE[rating!]}&rdquo;
          </p>
          {comment ? <p className="text-foreground/80">&ldquo;{comment}&rdquo;</p> : null}
          <p className="text-xs text-muted-foreground">
            Saved here but not sent — feedback cannot reach your agent until the maintenance service
            is connected.
          </p>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="text-sm font-medium text-accent hover:underline"
          >
            Edit
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setTried(true)
            if (rating !== null) setSent(true)
          }}
          className="space-y-3"
        >
          <fieldset>
            <legend className="mb-2 text-xs font-medium text-muted-foreground">How was the work?</legend>
            <div className="flex flex-wrap gap-1.5">
              {SCALE.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={rating === i}
                  onClick={() => setRating(i)}
                  className={cn(
                    'h-9 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40',
                    rating === i
                      ? 'bg-teal-500 text-white'
                      : 'border border-border text-muted-foreground hover:bg-muted',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
            {tried && rating === null ? (
              <p className="mt-1 text-sm text-destructive">Choose how the work went</p>
            ) : null}
          </fieldset>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={2}
            maxLength={400}
            placeholder="Anything to add? Were they on time, did they clean up? (optional)"
            aria-label={`Comment on ${job.technician}`}
            className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          />
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-3 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
          >
            <Icon name="Send" className="h-4 w-4" />
            Send feedback
          </button>
        </form>
      )}
    </li>
  )
}
