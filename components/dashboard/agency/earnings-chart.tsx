'use client'

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { cn } from '@/lib/utils'
import { formatKes, formatKesCompact } from '@/lib/format'
import { earningsTrend } from '@/lib/dashboard/agency-data'

/**
 * Twelve months of agency revenue, by where it came from.
 *
 * Bars, not the area the landlord dashboard uses, because these are monthly
 * totals — discrete amounts invoiced once a month — whereas the landlord chart
 * is a daily inflow that genuinely flows. Stacked, because the two sources sum
 * to the month's revenue and the total height is the figure a principal
 * compares month to month.
 *
 * Management fees take the brand teal; letting fees, which arrive in lumps
 * when units are let, take the indigo second series. Same tokens and the same
 * dashed three-line grid as every other chart here.
 */
const chartConfig = {
  management: { label: 'Management fees', color: 'hsl(var(--chart-1))' },
  letting: { label: 'Letting fees', color: 'hsl(var(--chart-2))' },
} satisfies ChartConfig

export function EarningsChart({
  className,
  description = 'Agency revenue by month, before agent commission',
}: {
  className?: string
  description?: string
}) {
  const data = earningsTrend.map((d) => ({ ...d, label: d.month.split(' ')[0] }))
  const total = earningsTrend.reduce((n, d) => n + d.management + d.letting, 0)

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardHeader className="flex flex-col gap-1 space-y-0 pb-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="grid gap-1">
          <CardTitle>Revenue by month</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <p className="text-sm text-muted-foreground sm:text-right">
          <span className="block text-lg font-semibold tabular-nums text-foreground">
            {formatKes(total)}
          </span>
          over the year
        </p>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-[260px] w-full">
          <BarChart data={data} margin={{ left: 0, right: 0 }}>
            <CartesianGrid
              vertical={false}
              strokeDasharray="4 4"
              horizontalCoordinatesGenerator={({ offset }) => {
                const top = offset?.top ?? 0
                const height = offset?.height ?? 0
                return [0.25, 0.5, 0.75].map((f) => top + height * f)
              }}
            />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={64}
              tickFormatter={(v) => formatKesCompact(Number(v))}
            />
            <ChartTooltip
              cursor={{ fill: 'hsl(var(--muted))', opacity: 0.6 }}
              content={
                <ChartTooltipContent
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.month ?? ''}
                  formatter={(value, name) => [
                    formatKes(Number(value)),
                    chartConfig[name as keyof typeof chartConfig]?.label ?? String(name),
                  ]}
                  indicator="dot"
                />
              }
            />
            <Bar dataKey="management" stackId="a" fill="var(--color-management)" radius={[0, 0, 4, 4]} />
            <Bar dataKey="letting" stackId="a" fill="var(--color-letting)" radius={[4, 4, 0, 0]} />
            <ChartLegend content={<ChartLegendContent />} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
