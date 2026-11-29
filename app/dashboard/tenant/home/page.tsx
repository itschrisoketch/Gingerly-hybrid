import Link from 'next/link'
import { OpenRequestsCard } from '@/components/dashboard/tenant/request-progress'
import { OpenRequestCard } from '@/components/dashboard/tenant/tenant-requests'
import { LeaseTracker } from '@/components/dashboard/tenant/lease-tracker'
import { SolidPanel, TENANT_TABS_LIST, TENANT_TABS_TRIGGER } from '@/components/dashboard/tenant/tenant-cards'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Icon } from '@/components/ui/icon'
import { StatusBadge } from '@/components/ui/status-badge'
import { UnavailableButton } from '@/components/ui/unavailable-button'
import { cn } from '@/lib/utils'
import { CATEGORY } from '@/lib/dashboard/maintenance-meta'
import type { IconName } from '@/lib/icons/icon-map'
import {
  REQUEST_STAGES,
  SERVICE_CHARGE_LABEL,
  formatFullDate,
  leaseProgress,
  me,
  money,
  myJobs,
  requestStage,
  tenancy,
} from '@/lib/dashboard/tenant-view'

/**
 * My Home.
 *
 * Rebuilt on review back toward the original "My Home" template: its title
 * and tagline, with the unit and apartment named under them, and its three
 * tabs — Apartment Details, Maintenance and Amenities. Documents is no longer
 * a tab here; it already lives on the dashboard and its own page.
 *
 * Kept from the rebuild: the highlighted open-requests card, now orange while
 * anything is open (the rent-due colour) and teal once nothing is, with each
 * request's progress through Open → Acknowledged → Expert notified → Expert
 * sent → Resolved.
 *
 * Every earlier feature survives: unit details, floor, lease dates, rent,
 * deposit, amenities with their hours, the agent's contact, the maintenance
 * history and the route to report an issue. New: the service charge, and all
 * amounts in the currency of the signed contract.
 */

/** Lease progress counts from here, so server and client agree. */
const AS_OF = '2026-09-21'

export default function TenantUnitPage() {
  const openJobs = myJobs
    .filter((j) => j.status !== 'resolved')
    .sort((a, b) => (a.raisedAt < b.raisedAt ? 1 : -1))
  const history = [...myJobs].sort((a, b) => (a.raisedAt < b.raisedAt ? 1 : -1))
  const latest = openJobs[0]
  const sc = tenancy.serviceCharge

  const details: { label: string; value: string; icon: IconName }[] = [
    { label: 'Bedrooms', value: String(tenancy.bedrooms), icon: 'Home' },
    { label: 'Bathrooms', value: String(tenancy.bathrooms), icon: 'Droplets' },
    { label: 'Square metres', value: String(tenancy.areaSqm), icon: 'Building2' },
    { label: 'Floor', value: tenancy.floor === 0 ? 'Ground' : String(tenancy.floor), icon: 'Building' },
    { label: 'Furnishing', value: tenancy.furnished ? 'Furnished' : 'Unfurnished', icon: 'Star' },
  ]

  const lease = [
    { label: 'Start Date', value: formatFullDate(me.moveIn) },
    ...(tenancy.hasLease ? [{ label: 'End Date', value: formatFullDate(me.leaseEnd) }] : []),
    { label: 'Monthly Rent', value: money(me.rent) },
    ...(sc
      ? [
          {
            label: 'Service Charge',
            value: `${money(sc.amount)} ${SERVICE_CHARGE_LABEL[sc.frequency]}`,
            note: sc.covers,
          },
        ]
      : []),
    ...(tenancy.utilities ?? []).map((u) => ({
      label: `Utility — ${u.name}`,
      value:
        u.billing === 'metered'
          ? `${money(u.rate ?? 0)} per ${u.unit ?? 'unit'}`
          : `${money(u.amount ?? 0)} ${SERVICE_CHARGE_LABEL[u.frequency]}`,
      note:
        u.billing === 'metered'
          ? `Metered, billed ${SERVICE_CHARGE_LABEL[u.frequency]} with your rent`
          : `Billed ${SERVICE_CHARGE_LABEL[u.frequency]} with your rent`,
    })),
    { label: 'Security Deposit', value: money(tenancy.deposit) },
    { label: 'Contract Currency', value: tenancy.currency },
  ] as { label: string; value: string; note?: string }[]

  return (
    <div className="space-y-6 sm:space-y-8">
      <header>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">My Home</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your apartment details and maintenance requests with ease &middot; <span className="font-medium text-foreground">Unit {me.unit}</span>, {me.property}
        </p>
      </header>

      <OpenRequestsCard
        count={openJobs.length}
        title={latest?.title}
        raisedLabel={latest ? formatFullDate(latest.raisedAt) : undefined}
        stage={latest ? requestStage(latest) : undefined}
        extra={
          latest?.scheduledFor
            ? `${latest.assignee ?? 'A technician'} booked for ${formatFullDate(latest.scheduledFor)}${
                latest.scheduledTime ? `, ${latest.scheduledTime}` : ''
              }`
            : undefined
        }
      />

      <Tabs defaultValue="details" className="space-y-4 sm:space-y-6">
        <TabsList className={cn(TENANT_TABS_LIST, 'grid-cols-3 sm:grid-cols-3')}>
          <TabsTrigger value="details" className={TENANT_TABS_TRIGGER}>
            <Icon name="Home" className="h-4 w-4" />
            <span className="hidden sm:inline">Apartment</span> Details
          </TabsTrigger>
          <TabsTrigger value="maintenance" className={TENANT_TABS_TRIGGER}>
            <Icon name="Wrench" className="h-4 w-4" />
            Maintenance
          </TabsTrigger>
          <TabsTrigger value="amenities" className={TENANT_TABS_TRIGGER}>
            <Icon name="Star" className="h-4 w-4" />
            Amenities
          </TabsTrigger>
        </TabsList>

        {/* ---------------- Apartment details ---------------- */}
        <TabsContent value="details" className="space-y-4 sm:space-y-6">
          <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
            <SolidPanel
              tone="navy"
              label="Address"
              figure={
                <>
                  {me.property}, Unit {me.unit}
                </>
              }
              supporting={<>Floor {tenancy.floor === 0 ? 'Ground' : tenancy.floor}</>}
              icon="MapPin"
            />
            <SolidPanel
              tone="teal"
              label="Property management"
              figure={tenancy.agent.name}
              supporting="Your agent"
              icon="User"
            >
              <div className="flex flex-wrap gap-2">
                <a
                  href={`tel:${tenancy.agent.phone.replace(/\s/g, '')}`}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-medium text-teal-600 transition-colors hover:bg-white/90"
                >
                  <Icon name="Phone" className="h-4 w-4" />
                  <span className="tabular-nums">{tenancy.agent.phone}</span>
                </a>
                <Link
                  href="/dashboard/tenant/messages"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/15 px-4 text-sm font-medium text-white transition-colors hover:bg-white/25"
                >
                  <Icon name="MessageSquare" className="h-4 w-4" />
                  Send a message
                </Link>
              </div>
            </SolidPanel>
          </div>

          <section aria-labelledby="details-heading" className="space-y-3">
            <h2 id="details-heading" className="text-base font-bold text-foreground sm:text-lg">
              Apartment Details
            </h2>
            {/* Alternating teal and navy solid shapes. */}
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
              {details.map((d, i) => (
                <SolidPanel
                  key={d.label}
                  as="li"
                  size="sm"
                  tone={i % 2 === 0 ? 'teal' : 'navy'}
                  label={d.label}
                  figure={d.value}
                  icon={d.icon}
                />
              ))}
            </ul>
          </section>

          {tenancy.hasLease ? (
            <LeaseTracker
              {...leaseProgress(AS_OF)}
              startLabel={formatFullDate(me.moveIn)}
              endLabel={formatFullDate(me.leaseEnd)}
              tone="teal"
            />
          ) : null}

          <SolidPanel
            tone="navy"
            label={tenancy.hasLease ? 'Lease information' : 'Tenancy information'}
            icon="FileText"
          >
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {lease.map((item) => (
                <div key={item.label} className="space-y-1">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-white/75">
                    {item.label}
                  </dt>
                  <dd className="text-lg font-bold text-white tabular-nums sm:text-xl">{item.value}</dd>
                  {item.note ? <dd className="text-xs text-white/80">{item.note}</dd> : null}
                </div>
              ))}
            </dl>
          </SolidPanel>
        </TabsContent>

        {/* ---------------- Maintenance ---------------- */}
        <TabsContent value="maintenance">
          <Section
            icon="Wrench"
            title="Maintenance Requests"
            description="Everything raised on this unit since you moved in"
            action={
              <Link
                href="/dashboard/tenant/maintenance"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
              >
                <Icon name="Plus" className="h-4 w-4" />
                New request
              </Link>
            }
          >
            {history.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing has been raised on this unit yet.</p>
            ) : (
              <ul className="space-y-3 sm:space-y-4">
                {history.map((j) => {
                  const stage = requestStage(j)
                  const resolved = j.status === 'resolved'
                  if (!resolved) {
                    return (
                      <li key={j.id}>
                        <OpenRequestCard request={j} />
                      </li>
                    )
                  }
                  return (
                    <li key={j.id} className="space-y-4 rounded-2xl border border-border p-4 sm:p-5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className={cn(
                              'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white',
                              resolved ? 'bg-teal-500' : 'bg-orange-500',
                            )}
                          >
                            <Icon
                              name={resolved ? 'CheckCircle' : CATEGORY[j.category].icon}
                              className="h-5 w-5"
                            />
                          </span>
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-semibold text-foreground">{j.title}</h3>
                              <StatusBadge tone={resolved ? 'success' : 'warning'} size="sm">
                                {REQUEST_STAGES[stage]}
                              </StatusBadge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {CATEGORY[j.category].label} &middot; reported on {formatFullDate(j.raisedAt)}
                              {resolved && j.resolvedAt ? ` · resolved ${formatFullDate(j.resolvedAt)}` : null}
                            </p>
                            {j.assignee ? (
                              <p className="text-sm text-foreground">
                                Technician: <span className="font-medium">{j.assignee}</span>
                                {!resolved && j.scheduledFor
                                  ? ` · ${formatFullDate(j.scheduledFor)}${j.scheduledTime ? `, ${j.scheduledTime}` : ''}`
                                  : null}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        <Link
                          href="/dashboard/tenant/messages"
                          className="inline-flex h-9 shrink-0 items-center gap-2 self-start rounded-lg border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                        >
                          <Icon name="MessageSquare" className="h-4 w-4" />
                          Message
                        </Link>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </Section>
        </TabsContent>

        {/* ---------------- Amenities ---------------- */}
        <TabsContent value="amenities">
          <Section icon="Star" title="Building Amenities" description="What is shared, and when you can use it">
            <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {tenancy.amenities.map((a, i) => (
                <SolidPanel
                  key={a.name}
                  as="li"
                  size="sm"
                  tone={i % 2 === 0 ? 'teal' : 'navy'}
                  figure={<span className="text-lg sm:text-xl">{a.name}</span>}
                  supporting={a.access}
                  icon={AMENITY_ICON[a.name] ?? 'Star'}
                />
              ))}
            </ul>

            <div className="flex flex-col gap-4 rounded-2xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-500 text-white">
                  <Icon name="Calendar" className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-foreground">Book Amenities</h3>
                  <p className="text-sm text-muted-foreground">Reserve a shared space for a private event</p>
                </div>
              </div>
              <UnavailableButton icon="Calendar" reason="No booking endpoint yet — ask your agent to reserve a space">
                Make reservation
              </UnavailableButton>
            </div>
          </Section>
        </TabsContent>
      </Tabs>
    </div>
  )
}

const AMENITY_ICON: Record<string, IconName> = {
  'Borehole water': 'Droplets',
  'Backup generator': 'Zap',
  'Secure parking': 'Building',
  '24-hour security': 'Shield',
  Lift: 'ArrowUp',
  'Rooftop drying area': 'Sun',
}

function Section({
  icon,
  title,
  description,
  action,
  children,
}: {
  icon: IconName
  title: string
  description: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section>
      <header className="flex flex-wrap items-start justify-between gap-3 pb-4">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500 text-white">
            <Icon name={icon} className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-foreground sm:text-xl">{title}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        {action}
      </header>
      <div className="space-y-4 sm:space-y-6">{children}</div>
    </section>
  )
}
