import { useState } from 'react'
import { noop, useQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import {
  Check,
  Heart,
  MapPin,
  MessageSquare,
  Share2,
  Star,
  Tag,
} from 'lucide-react'
import { ListingCard } from '@/components/listing-card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { discoveryQueries } from '@/features/discovery/api/queries'
import { ListingGallery } from '@/features/listings/components/listing-gallery'
import { formatListingDate, formatPrice } from '@/lib/format'
import type { AttributeDefinition, ListingDetail } from '@/types/listing'

export const Route = createFileRoute('/listings/$listingId')({
  loader: async ({ context, params }) => {
    const listing = await context.queryClient
      .query(discoveryQueries.detail(params.listingId))
      .catch(noop)
    return { listing }
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData?.listing
          ? `${loaderData.listing.title} — Store`
          : 'Store',
      },
    ],
  }),
  component: ListingDetailPage,
})

function formatAttrLabel(
  key: string,
  defs: AttributeDefinition[],
): { label: string; unit?: string } {
  const def = defs.find((d) => d.key === key)
  if (def) return { label: def.label, unit: def.unit }
  const fallback = key.replace(/_/g, ' ')
  return { label: fallback.charAt(0).toUpperCase() + fallback.slice(1) }
}

function formatAttrValue(
  value: string | number | boolean,
  unit?: string,
): string {
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return unit ? `${value} ${unit}` : String(value)
}

function formatMemberSince(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function ListingDetailPage() {
  const { listingId } = Route.useParams()
  const [copied, setCopied] = useState(false)

  const detailQuery = useQuery(discoveryQueries.detail(listingId))
  const listing = detailQuery.data

  const categoryQuery = useQuery({
    ...discoveryQueries.categoryContext(listing?.categorySlug),
    enabled: Boolean(listing?.categorySlug),
  })

  const similarQuery = useQuery({
    ...discoveryQueries.listings({
      category: listing?.categorySlug,
      limit: 5,
    }),
    enabled: Boolean(listing?.categorySlug),
  })

  async function handleShare() {
    if (typeof window === 'undefined') return
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore clipboard errors when denied
    }
  }

  if (detailQuery.isPending) {
    return (
      <div className="flex flex-col gap-6 pb-12" aria-hidden="true">
        <div className="h-4 w-48 rounded bg-muted animate-pulse" />
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="flex flex-col gap-6">
            <div className="aspect-[4/3] rounded-xl bg-muted animate-pulse" />
            <div className="h-32 rounded-xl bg-muted animate-pulse" />
          </div>
          <div className="h-96 rounded-2xl bg-muted animate-pulse" />
        </div>
      </div>
    )
  }

  if (detailQuery.isError || !listing) {
    return (
      <div className="flex min-h-[24rem] flex-col items-center justify-center gap-3 rounded-2xl bg-card px-6 py-16 text-center">
        <p className="text-base font-medium text-foreground">
          Ad not found or unavailable
        </p>
        <p className="max-w-sm text-xs text-muted-foreground">
          It may have been removed by the seller or the server could not be
          reached.
        </p>
        <div className="flex gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => detailQuery.refetch()}
          >
            Retry
          </Button>
          <Button size="sm" render={<Link to="/" />}>
            Back to home
          </Button>
        </div>
      </div>
    )
  }

  const categoryContext = categoryQuery.data
  const currentCategory = categoryContext?.current
  const attributeDefs = currentCategory?.attributes ?? []
  const specEntries = Object.entries(listing.attributes ?? {})

  const similarItems = (similarQuery.data?.items ?? [])
    .filter((item) => item.id !== listing.id)
    .slice(0, 4)

  const summaryPanel = (
    <ListingSidebarCard
      listing={listing}
      copied={copied}
      onShare={handleShare}
    />
  )

  return (
    <div className="flex w-full flex-col gap-8 pb-14">
      {currentCategory ? (
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link to="/" />}>Home</BreadcrumbLink>
            </BreadcrumbItem>

            {categoryContext?.parents.map((parent) => (
              <span key={parent.id} className="contents">
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink
                    render={
                      <Link
                        to="/search"
                        search={{ category: parent.slug, page: 1 }}
                      />
                    }
                  >
                    {parent.name}
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </span>
            ))}

            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>
                <Link
                  to="/search"
                  search={{ category: currentCategory.slug, page: 1 }}
                  className="hover:underline"
                >
                  {currentCategory.name}
                </Link>
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
        <div className="flex min-w-0 flex-col gap-8">
          <ListingGallery images={listing.images} title={listing.title} />

          <div className="lg:hidden">{summaryPanel}</div>

          {specEntries.length > 0 ? (
            <section
              aria-labelledby="specs-heading"
              className="flex flex-col gap-4"
            >
              <h2
                id="specs-heading"
                className="text-base font-semibold tracking-tight text-foreground"
              >
                Details
              </h2>

              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
                {specEntries.map(([key, value]) => {
                  const { label, unit } = formatAttrLabel(key, attributeDefs)
                  return (
                    <div key={key} className="flex flex-col gap-0.5">
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd className="text-sm font-medium text-foreground">
                        {formatAttrValue(value, unit)}
                      </dd>
                    </div>
                  )
                })}
              </dl>
            </section>
          ) : null}

          <section
            aria-labelledby="description-heading"
            className="flex flex-col gap-2.5"
          >
            <h2
              id="description-heading"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Description
            </h2>
            <p className="max-w-prose whitespace-pre-line text-sm leading-relaxed text-foreground/90">
              {listing.description}
            </p>
          </section>
        </div>

        <aside className="hidden lg:sticky lg:top-24 lg:block">
          {summaryPanel}
        </aside>
      </div>

      {similarItems.length > 0 ? (
        <section
          aria-labelledby="similar-ads-heading"
          className="flex flex-col gap-5 pt-4"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2
              id="similar-ads-heading"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              More in {currentCategory?.name ?? 'this category'}
            </h2>
            <Link
              to="/search"
              search={{ category: listing.categorySlug, page: 1 }}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              View all
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4 lg:gap-x-6">
            {similarItems.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}

function ListingSidebarCard({
  listing,
  copied,
  onShare,
}: {
  listing: ListingDetail
  copied: boolean
  onShare: () => void
}) {
  const { user } = listing
  const initials = user.username.slice(0, 2).toUpperCase()
  const memberSince = formatMemberSince(user.createdAt)
  const isUnavailable =
    listing.status === 'reserved' || listing.status === 'sold'

  return (
    <div className="flex flex-col gap-5 rounded-2xl bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="size-3.5" aria-hidden="true" />
          <span>{listing.city}</span>
        </span>
        <time dateTime={listing.createdAt} suppressHydrationWarning>
          Posted {formatListingDate(listing.createdAt)}
        </time>
      </div>

      <div className="flex flex-col gap-2">
        <h1 className="text-xl font-semibold leading-snug tracking-tight text-foreground">
          {listing.title}
        </h1>
        <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
          {formatPrice(listing.price)}
        </p>
      </div>

      {isUnavailable ? (
        <div className="rounded-xl bg-muted px-3.5 py-2.5 text-xs font-medium text-foreground capitalize">
          This ad is currently {listing.status}.
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <Button type="button" size="lg" className="w-full" disabled>
          <MessageSquare className="size-4" />
          <span>Message seller</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full"
          disabled
        >
          <Tag className="size-4" />
          <span>Make an offer</span>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button type="button" variant="ghost" size="sm" disabled>
          <Heart className="size-4" />
          <span>Save</span>
        </Button>

        <Button type="button" variant="ghost" size="sm" onClick={onShare}>
          {copied ? (
            <>
              <Check className="size-4 text-success-foreground" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Share2 className="size-4" />
              <span>Share</span>
            </>
          )}
        </Button>
      </div>

      <div className="flex items-center gap-3 border-t border-border/60 pt-5">
        <Avatar className="size-10 shrink-0">
          <AvatarImage src={user.avatar} alt={user.username} />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="truncate text-sm font-semibold text-foreground">
            {user.username}
          </p>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-muted-foreground">
            {user.rating > 0 ? (
              <span className="inline-flex items-center gap-1 text-foreground">
                <Star className="size-3.5 fill-warning text-warning" />
                <span className="font-medium tabular-nums">{user.rating}</span>
              </span>
            ) : (
              <span>New seller</span>
            )}
            {memberSince ? <span>Since {memberSince}</span> : null}
          </div>
        </div>
      </div>
    </div>
  )
}
