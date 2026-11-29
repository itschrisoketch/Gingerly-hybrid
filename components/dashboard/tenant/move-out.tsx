'use client'

import * as React from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Icon } from '@/components/ui/icon'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

/**
 * Moving Out Notice, with the Request for Deposit beneath it.
 *
 * Lives on Payments rather than Calendar: what a tenant is really settling
 * when they leave is money — the last month's rent and the deposit — and the
 * deposit request only makes sense once notice has been given, so the two sit
 * together in that order.
 *
 * ⚠️ NOT SENT. There is no move-out or deposit endpoint on the API. Like the
 * report form on Maintenance, every field works and the entry stays on screen
 * after submitting, plainly marked as not sent, with the agent's number beside
 * it — a form nobody can fill cannot be reviewed, and one that silently drops
 * what was typed is worse.
 */

const FIELD =
  'h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40'

const REASONS = [
  'Moving to another area',
  'Buying a home',
  'Rent is too high',
  'Need a bigger or smaller unit',
  'Problems with the unit',
  'Other',
]

function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const t = new Date(Date.UTC(y, m - 1, d + days))
  return t.toISOString().slice(0, 10)
}

function longDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(y, m - 1, d)),
  )
}

export function MoveOut({
  asOf,
  noticeDays,
  depositLabel,
  phone,
  agentName,
  agentPhone,
}: {
  asOf: string
  noticeDays: number
  /** The deposit held, already formatted in the contract currency. */
  depositLabel: string
  phone: string
  agentName: string
  agentPhone: string
}) {
  const earliest = addDays(asOf, noticeDays)

  const noticeSchema = z.object({
    date: z
      .string()
      .min(1, 'Choose the date you will move out')
      .refine((v) => v >= earliest, `Notice is ${noticeDays} days — the earliest date is ${longDate(earliest)}`),
    reason: z.string().min(1, 'Choose a reason'),
    forwarding: z.string().max(200).optional(),
    confirm: z.literal(true, { errorMap: () => ({ message: 'Please confirm to give notice' }) }),
  })
  type Notice = z.infer<typeof noticeSchema>

  const depositSchema = z
    .object({
      method: z.enum(['mpesa', 'bank']),
      mpesa: z.string().optional(),
      bankName: z.string().optional(),
      account: z.string().optional(),
    })
    .superRefine((v, ctx) => {
      if (v.method === 'mpesa' && !v.mpesa?.trim())
        ctx.addIssue({ code: 'custom', path: ['mpesa'], message: 'Enter the M-Pesa number for the refund' })
      if (v.method === 'bank' && !v.account?.trim())
        ctx.addIssue({ code: 'custom', path: ['account'], message: 'Enter the account number' })
      if (v.method === 'bank' && !v.bankName?.trim())
        ctx.addIssue({ code: 'custom', path: ['bankName'], message: 'Enter the bank' })
    })
  type Deposit = z.infer<typeof depositSchema>

  const [notice, setNotice] = React.useState<Notice | null>(null)
  const [deposit, setDeposit] = React.useState<Deposit | null>(null)

  const noticeForm = useForm<Notice>({
    resolver: zodResolver(noticeSchema),
    defaultValues: { date: '', reason: '', forwarding: '', confirm: undefined as unknown as true },
  })
  const depositForm = useForm<Deposit>({
    resolver: zodResolver(depositSchema),
    defaultValues: { method: 'mpesa', mpesa: phone, bankName: '', account: '' },
  })
  const method = depositForm.watch('method')

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* ---------------- Moving Out Notice ---------------- */}
      <section className="rounded-2xl border border-border bg-card">
        <header className="flex items-center gap-2 p-4 pb-2 sm:p-6 sm:pb-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-500 text-white dark:bg-white/10">
            <Icon name="LogOut" className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-foreground sm:text-xl">Moving Out Notice</h2>
            <p className="text-sm text-muted-foreground">
              Tell your agent when you plan to leave. Notice is {noticeDays} days.
            </p>
          </div>
        </header>

        <div className="p-4 pt-4 sm:p-6 sm:pt-4">
          {notice ? (
            <Recorded
              title={`Notice recorded for ${longDate(notice.date)}`}
              lines={[`Reason: ${notice.reason}`, notice.forwarding ? `Forwarding contact: ${notice.forwarding}` : '']}
              agentName={agentName}
              agentPhone={agentPhone}
              onEdit={() => setNotice(null)}
            />
          ) : (
            <form
              noValidate
              onSubmit={noticeForm.handleSubmit((v) => setNotice(v))}
              className="grid gap-4 sm:grid-cols-2"
            >
              <Field label="Move-out date" error={noticeForm.formState.errors.date?.message} htmlFor="mo-date">
                <input id="mo-date" type="date" min={earliest} className={FIELD} {...noticeForm.register('date')} />
              </Field>
              <Field label="Reason for leaving" error={noticeForm.formState.errors.reason?.message}>
                <Controller
                  control={noticeForm.control}
                  name="reason"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-10" aria-label="Reason for leaving">
                        <SelectValue placeholder="Choose a reason" />
                      </SelectTrigger>
                      <SelectContent>
                        {REASONS.map((r) => (
                          <SelectItem key={r} value={r}>
                            {r}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
              <Field
                label="Forwarding phone or email (optional)"
                htmlFor="mo-forward"
                className="sm:col-span-2"
              >
                <input
                  id="mo-forward"
                  className={FIELD}
                  placeholder="Where your agent can reach you after you leave"
                  {...noticeForm.register('forwarding')}
                />
              </Field>
              <div className="sm:col-span-2">
                <Controller
                  control={noticeForm.control}
                  name="confirm"
                  render={({ field }) => (
                    <label className="flex items-start gap-3 text-sm text-foreground">
                      <Checkbox
                        checked={field.value === true}
                        onCheckedChange={(c) => field.onChange(c === true ? true : undefined)}
                        className="mt-0.5"
                      />
                      I understand rent is due until the move-out date, and the unit will be checked
                      against the move-in inventory before my deposit is returned.
                    </label>
                  )}
                />
                {noticeForm.formState.errors.confirm ? (
                  <p className="mt-1 text-sm text-destructive">{noticeForm.formState.errors.confirm.message}</p>
                ) : null}
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
                >
                  <Icon name="Send" className="h-4 w-4" />
                  Give notice
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* ---------------- Request for Deposit ---------------- */}
      <section className={cn('rounded-2xl border border-border bg-card', !notice && 'opacity-80')}>
        <header className="flex flex-wrap items-start justify-between gap-3 p-4 pb-2 sm:p-6 sm:pb-2">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500 text-white">
              <Icon name="Shield" className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-foreground sm:text-xl">Request for Deposit</h2>
              <p className="text-sm text-muted-foreground">
                Ask for your deposit back once you have given notice.
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-teal-600 px-4 py-2 text-white">
            <p className="text-xs text-white/80">Deposit held</p>
            <p className="text-lg font-bold tabular-nums">{depositLabel}</p>
          </div>
        </header>

        <div className="p-4 pt-4 sm:p-6 sm:pt-4">
          {!notice ? (
            <p className="flex items-start gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
              <Icon name="Lock" className="mt-0.5 h-4 w-4 shrink-0" />
              Give your moving out notice above first. The deposit is returned after the unit has been
              checked on the day you leave.
            </p>
          ) : deposit ? (
            <Recorded
              title="Deposit request recorded"
              lines={[
                deposit.method === 'mpesa'
                  ? `Refund to M-Pesa ${deposit.mpesa}`
                  : `Refund to ${deposit.bankName}, account ${deposit.account}`,
                `After the check-out inspection on ${longDate(notice.date)}`,
              ]}
              agentName={agentName}
              agentPhone={agentPhone}
              onEdit={() => setDeposit(null)}
            />
          ) : (
            <form
              noValidate
              onSubmit={depositForm.handleSubmit((v) => setDeposit(v))}
              className="grid gap-4 sm:grid-cols-2"
            >
              <fieldset className="sm:col-span-2">
                <legend className="mb-2 text-sm font-medium text-foreground">Refund to</legend>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { v: 'mpesa', label: 'M-Pesa' },
                      { v: 'bank', label: 'Bank account' },
                    ] as const
                  ).map((o) => (
                    <label
                      key={o.v}
                      className={cn(
                        'flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-4 text-sm font-medium',
                        method === o.v
                          ? 'border-teal-500 bg-teal-500 text-white'
                          : 'border-border text-foreground hover:bg-muted',
                      )}
                    >
                      <input type="radio" value={o.v} className="sr-only" {...depositForm.register('method')} />
                      {o.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              {method === 'mpesa' ? (
                <Field label="M-Pesa number" htmlFor="dep-mpesa" error={depositForm.formState.errors.mpesa?.message}>
                  <input id="dep-mpesa" type="tel" className={FIELD} {...depositForm.register('mpesa')} />
                </Field>
              ) : (
                <>
                  <Field label="Bank" htmlFor="dep-bank" error={depositForm.formState.errors.bankName?.message}>
                    <input id="dep-bank" className={FIELD} placeholder="e.g. Equity Bank" {...depositForm.register('bankName')} />
                  </Field>
                  <Field label="Account number" htmlFor="dep-acc" error={depositForm.formState.errors.account?.message}>
                    <input id="dep-acc" className={FIELD} {...depositForm.register('account')} />
                  </Field>
                </>
              )}

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
                >
                  <Icon name="Send" className="h-4 w-4" />
                  Request deposit
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  )
}

function Field({
  label,
  htmlFor,
  error,
  className,
  children,
}: {
  label: string
  htmlFor?: string
  error?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}

function Recorded({
  title,
  lines,
  agentName,
  agentPhone,
  onEdit,
}: {
  title: string
  lines: string[]
  agentName: string
  agentPhone: string
  onEdit: () => void
}) {
  return (
    <div className="space-y-3 rounded-xl border border-teal-500/40 bg-teal-50 p-4 dark:bg-teal-500/10">
      <p className="flex items-center gap-2 font-semibold text-foreground">
        <Icon name="CheckCircle" className="h-5 w-5 text-teal-500" />
        {title}
      </p>
      <ul className="space-y-1 text-sm text-foreground/80">
        {lines.filter(Boolean).map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <p className="flex items-start gap-2 text-sm text-muted-foreground">
        <Icon name="Info" className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Not sent yet — there is no move-out service on Gingerly so far. Please also tell {agentName}{' '}
          directly on{' '}
          <a href={`tel:${agentPhone.replace(/\s/g, '')}`} className="font-medium text-foreground underline">
            {agentPhone}
          </a>
          .
        </span>
      </p>
      <button type="button" onClick={onEdit} className="text-sm font-medium text-accent hover:underline">
        Edit
      </button>
    </div>
  )
}
