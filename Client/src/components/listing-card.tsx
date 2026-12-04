import { Link } from '@tanstack/react-router'
import { Heart, ImageOff } from 'lucide-react'
import { formatListingDate, formatPrice } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { EntityId, ListingSummary } from '@/types/listing'

type ListingCardProps = {
  listing: ListingSummary
  isFavorited?: boolean
  onToggleFavorite?: (listingId: EntityId) => void
}

function CardThumbnail({
  src,
  alt,
  className,
}: {
  src?: string
  alt: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'relative aspect-4/3 overflow-hidden rounded-lg bg-muted',
        className,
      )}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="size-full object-cover transition-transform duration-300 ease-out"
        />
      ) : (
        <div className="flex size-full items-center justify-center text-muted-foreground">
          <ImageOff className="size-6 stroke-[1.5]" aria-hidden="true" />
        </div>
      )}
    </div>
  )
}

function FavoriteButton({
  listingId,
  isFavorited,
  onToggleFavorite,
  className,
}: {
  listingId: EntityId
  isFavorited: boolean
  onToggleFavorite: (listingId: EntityId) => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={() => onToggleFavorite(listingId)}
      aria-label={isFavorited ? 'Remove from saved' : 'Save ad'}
      aria-pressed={isFavorited}
      className={cn(
        'z-10 flex size-8 items-center justify-center rounded-full bg-background/85 text-foreground backdrop-blur-sm transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className,
      )}
    >
      <Heart
        className={cn(
          'size-4 transition-colors',
          isFavorited && 'fill-destructive text-destructive',
        )}
      />
    </button>
  )
}

export function ListingCard({
  listing,
  isFavorited = false,
  onToggleFavorite,
}: ListingCardProps) {
  return (
    <article className="group relative flex flex-col">
      <div className="relative">
        <CardThumbnail src={listing.images[0]} alt={listing.title} />

        {onToggleFavorite ? (
          <FavoriteButton
            listingId={listing.id}
            isFavorited={isFavorited}
            onToggleFavorite={onToggleFavorite}
            className="absolute top-2 right-2"
          />
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 pt-2.5">
        <h3 className="line-clamp-2 min-h-[2lh] text-sm leading-snug font-medium text-foreground/90 transition-colors group-hover:text-foreground">
          <Link
            to="/listings/$listingId"
            params={{ listingId: listing.id }}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            {listing.title}
          </Link>
        </h3>

        <p className="text-base leading-tight font-semibold tracking-tight text-foreground tabular-nums">
          {formatPrice(listing.price)}
        </p>

        <div className="flex items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
          <span className="truncate">{listing.city}</span>
          <time
            dateTime={listing.createdAt}
            suppressHydrationWarning
            className="shrink-0"
          >
            {formatListingDate(listing.createdAt)}
          </time>
        </div>
      </div>
    </article>
  )
}

export function ListingRowCard({
  listing,
  isFavorited = false,
  onToggleFavorite,
}: ListingCardProps) {
  return (
    <article className="group relative flex gap-3.5 rounded-xl bg-card p-3 transition-colors hover:bg-card/80 sm:gap-5 sm:p-3.5">
      <CardThumbnail
        src={listing.images[0]}
        alt={listing.title}
        className="w-28 shrink-0 self-start sm:w-48 md:w-52"
      />

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div className="flex flex-col gap-1">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <h3 className="min-w-0 flex-1 line-clamp-2 text-sm leading-snug font-medium text-foreground sm:text-base">
              <Link
                to="/listings/$listingId"
                params={{ listingId: listing.id }}
                className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
              >
                {listing.title}
              </Link>
            </h3>

            <p className="shrink-0 text-base leading-snug font-semibold tracking-tight text-foreground tabular-nums sm:text-lg">
              {formatPrice(listing.price)}
            </p>
          </div>

          {listing.description ? (
            <p className="hidden line-clamp-2 text-sm leading-relaxed text-muted-foreground sm:block">
              {listing.description}
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3 pt-1 text-xs text-muted-foreground">
          <span className="truncate">{listing.city}</span>

          <div className="flex shrink-0 items-center gap-2">
            <time dateTime={listing.createdAt} suppressHydrationWarning>
              {formatListingDate(listing.createdAt)}
            </time>

            {onToggleFavorite ? (
              <FavoriteButton
                listingId={listing.id}
                isFavorited={isFavorited}
                onToggleFavorite={onToggleFavorite}
                className="size-7 bg-transparent hover:bg-muted"
              />
            ) : null}
          </div>
        </div>
      </div>
    </article>
  )
}

export function ListingCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col">
      <div className="aspect-4/3 rounded-lg bg-muted animate-pulse" />
      <div className="flex flex-col gap-2 pt-2.5">
        <div className="h-4 w-4/5 rounded bg-muted animate-pulse" />
        <div className="h-4 w-20 rounded bg-muted animate-pulse" />
        <div className="flex justify-between pt-0.5">
          <div className="h-3 w-16 rounded bg-muted animate-pulse" />
          <div className="h-3 w-12 rounded bg-muted animate-pulse" />
        </div>
      </div>
    </div>
  )
}

export function ListingRowCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex gap-3.5 rounded-xl bg-card p-3 sm:gap-5 sm:p-3.5"
    >
      <div className="aspect-4/3 w-28 shrink-0 rounded-lg bg-muted animate-pulse sm:w-48 md:w-52" />
      <div className="flex flex-1 flex-col justify-between gap-3 py-0.5">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between gap-4">
            <div className="h-4 w-3/5 rounded bg-muted animate-pulse" />
            <div className="h-5 w-20 rounded bg-muted animate-pulse" />
          </div>
          <div className="hidden h-3.5 w-4/5 rounded bg-muted animate-pulse sm:block" />
        </div>
        <div className="flex justify-between">
          <div className="h-3 w-20 rounded bg-muted animate-pulse" />
          <div className="h-3 w-14 rounded bg-muted animate-pulse" />
        </div>
      </div>
    </div>
  )
}
