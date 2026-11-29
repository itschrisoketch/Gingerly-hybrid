'use client'

import * as React from 'react'
import { Tabs } from '@/components/ui/tabs'

/**
 * Tabs that open on the tab named in the URL hash, so a link such as
 * `/dashboard/tenant/payments#methods` (the dashboard's "Update payment
 * method") lands on the right tab instead of the first one.
 */
export function HashTabs({
  defaultValue,
  values,
  className,
  children,
}: {
  defaultValue: string
  values: string[]
  className?: string
  children: React.ReactNode
}) {
  const [value, setValue] = React.useState(defaultValue)

  React.useEffect(() => {
    const read = () => {
      const hash = window.location.hash.slice(1)
      if (values.includes(hash)) setValue(hash)
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [values])

  return (
    <Tabs
      value={value}
      onValueChange={(v) => {
        setValue(v)
        try {
          history.replaceState(null, '', `#${v}`)
        } catch {
          /* ignore */
        }
      }}
      className={className}
    >
      {children}
    </Tabs>
  )
}
