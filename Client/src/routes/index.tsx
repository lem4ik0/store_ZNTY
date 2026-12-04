import { noop, useInfiniteQuery } from '@tanstack/react-query'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { ListingCard, ListingCardSkeleton } from '@/components/listing-card'
import { discoveryQueries } from '@/features/discovery/api/queries'

const HOME_FEED_QUERY = { sort: 'newest' as const, limit: 12 }

export const Route = createFileRoute('/')({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient
        .infiniteQuery(discoveryQueries.infiniteListings(HOME_FEED_QUERY))
        .catch(noop),
    ])
  },
  component: HomePage,
})

function HomePage() {
  const feedQuery = useInfiniteQuery(
    discoveryQueries.infiniteListings(HOME_FEED_QUERY),
  )

  const items = feedQuery.data?.pages.flatMap((page) => page.items) ?? []

  return (
    <div className="flex flex-col gap-8 pb-12">
      <section
        aria-labelledby="recent-ads-heading"
        className="flex flex-col gap-5"
      >
        <div className="flex items-baseline justify-between gap-4">
          <h1
            id="recent-ads-heading"
            className="text-xl font-semibold tracking-tight text-foreground"
          >
            Recent ads
          </h1>

          <Link
            to="/search"
            search={{ page: 1 }}
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Browse all
          </Link>
        </div>

        {feedQuery.isPending ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : feedQuery.isError ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-card px-6 py-14 text-center">
            <p className="text-sm font-medium text-foreground">
              Could not load recent ads
            </p>
            <p className="max-w-sm text-xs text-muted-foreground">
              Make sure your API server is running, then try again.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => feedQuery.refetch()}
            >
              Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-card px-6 py-14 text-center">
            <p className="text-sm font-medium text-foreground">No ads yet</p>
            <p className="text-xs text-muted-foreground">
              Items posted by sellers will show up here.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-8">
              {items.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>

            {feedQuery.hasNextPage ? (
              <div className="flex justify-center pt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={feedQuery.isFetchingNextPage}
                  onClick={() => feedQuery.fetchNextPage()}
                >
                  {feedQuery.isFetchingNextPage ? (
                    <>
                      <Spinner />
                      <span>Loading...</span>
                    </>
                  ) : (
                    'Load more'
                  )}
                </Button>
              </div>
            ) : null}
          </>
        )}
      </section>
    </div>
  )
}
