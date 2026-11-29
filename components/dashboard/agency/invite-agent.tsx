'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { PRIMARY_ACTION } from '@/components/dashboard/agency/console-header'

/**
 * Invite an agent to the agency: who they are, where they work, and their
 * share of the management fee.
 *
 * ⚠️ NOT SENT. The API has no agent entity and no invite flow. The form
 * validates and keeps what was entered, and the confirmation says plainly that
 * no invitation went out. Invites drafted this visit are counted on the button.
 */
const schema = z.object({
  name: z.string().trim().min(2, 'Enter their full name'),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?254|0)\d{9}$/, 'Use a Kenyan number, e.g. 0712 345 678 or +254712345678'),
  email: z.string().trim().email('Enter a valid email'),
  territory: z.string().trim().min(2, 'Which areas will they cover?'),
  split: z.coerce.number().min(10, 'At least 10%').max(70, 'At most 70%'),
})
type Invite = z.infer<typeof schema>

const FIELD =
  'h-10 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40'

export function InviteAgent() {
  const [open, setOpen] = React.useState(false)
  const [drafted, setDrafted] = React.useState<Invite[]>([])
  const [last, setLast] = React.useState<Invite | null>(null)

  const form = useForm<Invite>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', phone: '', email: '', territory: '', split: 35 },
  })
  const e = form.formState.errors

  const submit = (v: Invite) => {
    setDrafted((d) => [...d, v])
    setLast(v)
    form.reset({ name: '', phone: '', email: '', territory: '', split: 35 })
    toast.info(`Invite for ${v.name} recorded, not sent`, {
      description: 'There is no agents service yet — no invitation went out.',
    })
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setLast(null)
          setOpen(true)
        }}
        className={PRIMARY_ACTION}
      >
        <Icon name="UserPlus" className="h-4 w-4" />
        Invite agent{drafted.length > 0 ? ` (${drafted.length} drafted)` : ''}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Invite an agent</DialogTitle>
            <DialogDescription>
              They will get a link to set up their account and see the landlords you assign them.
            </DialogDescription>
          </DialogHeader>

          {last ? (
            <div className="space-y-3 rounded-xl border border-teal-500/40 bg-teal-50 p-4 text-sm dark:bg-teal-500/10">
              <p className="flex items-center gap-2 font-semibold text-foreground">
                <Icon name="CheckCircle" className="h-5 w-5 text-teal-500" />
                Invite for {last.name} recorded
              </p>
              <p className="text-foreground/80">
                {last.territory} &middot; {last.split}% split &middot; {last.email} &middot; {last.phone}
              </p>
              <p className="text-muted-foreground">
                Not sent — Gingerly has no agent accounts yet, so no invitation went out. Share the details with them
                directly for now.
              </p>
            </div>
          ) : (
            <form id="invite-agent" noValidate onSubmit={form.handleSubmit(submit)} className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" error={e.name?.message} htmlFor="ia-name" className="sm:col-span-2">
                <input id="ia-name" className={FIELD} placeholder="e.g. Mercy Wambui" {...form.register('name')} />
              </Field>
              <Field label="Phone" error={e.phone?.message} htmlFor="ia-phone">
                <input id="ia-phone" type="tel" className={FIELD} placeholder="0712 345 678" {...form.register('phone')} />
              </Field>
              <Field label="Email" error={e.email?.message} htmlFor="ia-email">
                <input id="ia-email" type="email" className={FIELD} placeholder="name@agency.co.ke" {...form.register('email')} />
              </Field>
              <Field label="Areas they cover" error={e.territory?.message} htmlFor="ia-area">
                <input id="ia-area" className={FIELD} placeholder="e.g. Kilimani & Hurlingham" {...form.register('territory')} />
              </Field>
              <Field label="Share of management fee (%)" error={e.split?.message} htmlFor="ia-split">
                <input id="ia-split" type="number" min={10} max={70} className={FIELD} {...form.register('split')} />
              </Field>
            </form>
          )}

          <DialogFooter className="gap-2">
            {last ? (
              <>
                <Button variant="outline" onClick={() => setLast(null)}>
                  Invite another
                </Button>
                <Button onClick={() => setOpen(false)} className="bg-accent text-accent-foreground hover:bg-accent/90">
                  Done
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" form="invite-agent" className="bg-accent text-accent-foreground hover:bg-accent/90">
                  Send invite
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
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
  htmlFor: string
  error?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={['space-y-1.5', className].filter(Boolean).join(' ')}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}
