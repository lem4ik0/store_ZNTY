import { useEffect, useState } from 'react'
import { keepPreviousData, noop, useQuery } from '@tanstack/react-query'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { SlidersHorizontal } from 'lucide-react'
import {
  ListingRowCard,
  ListingRowCardSkeleton,
} from '@/components/listing-card'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetFooter,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { discoveryQueries } from '@/features/discovery/api/queries'
import { SearchFilterPanel } from '@/features/discovery/components/search-filters'
import { listingSearchSchema } from '@/features/discovery/schemas/search-params'
import type { ListingSearchParams } from '@/features/discovery/schemas/search-params'
import type { CategoryNode } from '@/types/listing'

const SEARCH_LIMIT = 12

const SORT_OPTIONS = [
  { label: 'Newest first', value: 'newest' },
  { label: 'Price: low to high', value: 'price_asc' },
  { label: 'Price: high to low', value: 'price_desc' },
] as const

function countActiveFilters(search: ListingSearchParams): number {
  let count = 0
  if (search.city) count += 1
  if (search.minPrice !== undefined || search.maxPrice !== undefined) count += 1
  if (search.q && search.category) count += 1
  if (search.attrs) count += Object.keys(search.attrs).length
  return count
}

export const Route = createFileRoute('/search')({
  validateSearch: listingSearchSchema,
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps }) => {
    const hasIntent = Boolean(
      deps.q ||
      deps.category ||
      deps.city ||
      deps.minPrice !== undefined ||
      deps.maxPrice !== undefined ||
      (deps.attrs && Object.keys(deps.attrs).length > 0),
    )

    if (hasIntent) {
      await context.queryClient
        .query(discoveryQueries.listings({ ...deps, limit: SEARCH_LIMIT }))
        .catch(noop)
    } else {
      await context.queryClient
        .query(discoveryQueries.categoryContext(undefined))
        .catch(noop)
    }
  },
  component: SearchPage,
})

function SearchPage() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [mobileDraft, setMobileDraft] = useState<ListingSearchParams>(search)
  const [stableCategoryContext, setStableCategoryContext] =
    useState<CategoryNode | null>(null)

  useEffect(() => {
    setMobileDraft(search)
  }, [search])

  const hasIntent = Boolean(
    search.q ||
    search.category ||
    search.city ||
    search.minPrice !== undefined ||
    search.maxPrice !== undefined ||
    (search.attrs && Object.keys(search.attrs).length > 0),
  )

  const listingsQuery = useQuery({
    ...discoveryQueries.listings({ ...search, limit: SEARCH_LIMIT }),
    enabled: hasIntent,
    placeholderData: keepPreviousData,
  })

  const rootsQuery = useQuery({
    ...discoveryQueries.categoryContext(undefined),
    enabled: !hasIntent,
  })

  useEffect(() => {
    setStableCategoryContext(null)
  }, [search.category])

  useEffect(() => {
    if (listingsQuery.data?.categoryContext !== undefined) {
      setStableCategoryContext(listingsQuery.data.categoryContext)
    }
  }, [listingsQuery.data?.categoryContext])

  if (!hasIntent) {
    const roots = rootsQuery.data?.children ?? []
    return (
      <div className="flex w-full flex-col gap-6 pb-12">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            What are you looking for?
          </h1>
          <p className="text-sm text-muted-foreground">
            Search above or pick a category to start browsing.
          </p>
        </div>

        {roots.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {roots.map((cat) => (
              <Link
                key={cat.id}
                to="/search"
                search={{ category: cat.slug, page: 1 }}
                className="rounded-xl bg-card px-4 py-2.5 text-sm font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    )
  }

  const data = listingsQuery.data
  const categoryContext = data?.categoryContext ?? stableCategoryContext
  const currentCategory = categoryContext?.current
  const items = data?.items ?? []
  const totalPages = data?.totalPages ?? 1
  const activeCount = countActiveFilters(search)

  const heading = search.q
    ? `“${search.q}”`
    : (currentCategory?.name ?? search.city ?? 'Search')

  function applySearch(next: ListingSearchParams) {
    navigate({ to: '/search', search: next })
  }

  function resetFilters() {
    navigate({
      to: '/search',
      search: {
        q: search.q,
        category: search.q ? undefined : search.category,
        sort: search.sort,
        page: 1,
      },
    })
  }

  return (
    <div className="flex w-full flex-col gap-6 pb-12">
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
                        search={{
                          ...search,
                          category: parent.slug,
                          attrs: undefined,
                          page: 1,
                        }}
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
              <BreadcrumbPage>{currentCategory.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {heading}
        </h1>

        <div className="flex items-center gap-2">
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger
              render={
                <Button variant="outline" size="sm" className="lg:hidden" />
              }
            >
              <SlidersHorizontal className="size-4" />
              <span>Filters{activeCount > 0 ? ` (${activeCount})` : ''}</span>
            </SheetTrigger>
            <SheetPopup side="left">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <SheetPanel>
                <SearchFilterPanel
                  value={mobileDraft}
                  onChange={setMobileDraft}
                  onReset={() => {
                    resetFilters()
                    setSheetOpen(false)
                  }}
                  categoryContext={categoryContext}
                  categoryFacets={data?.facets.categories}
                  instant={false}
                />
              </SheetPanel>
              <SheetFooter>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    resetFilters()
                    setSheetOpen(false)
                  }}
                >
                  Reset
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    applySearch({ ...mobileDraft, page: 1 })
                    setSheetOpen(false)
                  }}
                >
                  Show results
                </Button>
              </SheetFooter>
            </SheetPopup>
          </Sheet>

          <Select
            items={SORT_OPTIONS}
            value={search.sort}
            onValueChange={(value) => {
              if (!value) return
              applySearch({
                ...search,
                sort: value,
                page: 1,
              })
            }}
          >
            <SelectTrigger aria-label="Sort results" className="w-44 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectPopup>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <SearchFilterPanel
            value={search}
            onChange={applySearch}
            onReset={resetFilters}
            categoryContext={categoryContext}
            categoryFacets={data?.facets.categories}
            instant
          />
        </aside>

        <section
          aria-label="Search results"
          className="flex min-h-[28rem] min-w-0 flex-col gap-8"
        >
          {listingsQuery.isPending ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <ListingRowCardSkeleton key={i} />
              ))}
            </div>
          ) : listingsQuery.isError ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl px-6 py-14 text-center">
              <p className="text-sm font-medium text-foreground">
                Could not load results
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => listingsQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl px-6 py-16 text-center">
              <p className="text-sm font-medium text-foreground">
                Nothing matched your filters
              </p>
              <p className="max-w-sm text-xs text-muted-foreground">
                Try clearing your price range, location, or item specs.
              </p>
              {activeCount > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={resetFilters}
                >
                  Reset filters
                </Button>
              ) : null}
            </div>
          ) : (
            <>
              <div
                className={
                  listingsQuery.isPlaceholderData
                    ? 'flex flex-col gap-3 opacity-70 transition-opacity'
                    : 'flex flex-col gap-3'
                }
              >
                {items.map((listing) => (
                  <ListingRowCard key={listing.id} listing={listing} />
                ))}
              </div>

              {totalPages > 1 ? (
                <div className="flex items-center justify-center gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={search.page <= 1}
                    onClick={() => {
                      applySearch({ ...search, page: search.page - 1 })
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                  >
                    Previous
                  </Button>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    Page {search.page} of {totalPages}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={search.page >= totalPages}
                    onClick={() => {
                      applySearch({ ...search, page: search.page + 1 })
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                  >
                    Next
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
