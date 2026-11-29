'use client'

import * as React from 'react'
import Link from 'next/link'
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
import { cn } from '@/lib/utils'

/**
 * "Managed by Kevin Mutua · Change": move a landlord to another agent.
 *
 * ⚠️ NOT SENT. The API has no agent entity, so this changes the screen only
 * and says so. A reload resets it.
 */
export function ReassignAgent({
  landlordName,
  currentAgentId,
  agents,
}: {
  landlordName: string
  currentAgentId: string
  agents: { id: string; name: string; territory: string; onLeave: boolean; landlords: number }[]
}) {
  const [agentId, setAgentId] = React.useState(currentAgentId)
  const [pick, setPick] = React.useState(currentAgentId)
  const [open, setOpen] = React.useState(false)
  const current = agents.find((a) => a.id === agentId)
  const changed = agentId !== currentAgentId

  const save = () => {
    setAgentId(pick)
    setOpen(false)
    const to = agents.find((a) => a.id === pick)
    toast.info(`${landlordName} moved to ${to?.name} on screen only`, {
      description: 'Nothing was sent — there is no agents service yet.',
    })
  }

  return (
    <>
      Managed by{' '}
      <Link
        href={`/dashboard/agency/agents/${agentId}`}
        className="font-medium text-foreground underline underline-offset-4"
      >
        {current?.name}
      </Link>
      {changed ? <span className="text-xs text-muted-foreground"> (not sent)</span> : null}{' '}
      <button
        type="button"
        onClick={() => {
          setPick(agentId)
          setOpen(true)
        }}
        className="font-medium text-accent hover:underline"
      >
        Change
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reassign {landlordName}</DialogTitle>
            <DialogDescription>
              Choose the agent who looks after this landlord, their properties and tenants.
            </DialogDescription>
          </DialogHeader>
          <ul role="radiogroup" className="space-y-2">
            {agents.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={pick === a.id}
                  onClick={() => setPick(a.id)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors',
                    pick === a.id ? 'border-teal-500 bg-teal-500 text-white' : 'border-border hover:bg-muted',
                  )}
                >
                  <span>
                    <span className="block text-sm font-medium">{a.name}</span>
                    <span className={cn('block text-xs', pick === a.id ? 'text-white/85' : 'text-muted-foreground')}>
                      {a.territory} · {a.landlords} {a.landlords === 1 ? 'landlord' : 'landlords'}
                      {a.onLeave ? ' · on leave' : ''}
                    </span>
                  </span>
                  {a.id === agentId ? (
                    <span className={cn('text-xs font-medium', pick === a.id ? 'text-white' : 'text-muted-foreground')}>
                      Current
                    </span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
          <p className="flex items-start gap-2 text-xs text-muted-foreground">
            <Icon name="Info" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Changes this screen only — there is no agents service yet.
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={save}
              disabled={pick === agentId}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              Reassign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
