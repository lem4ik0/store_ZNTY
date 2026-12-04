import { useEffect, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { CirclePlus, Plus, Search, User } from 'lucide-react'
import {
  Autocomplete,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
} from '@/components/ui/autocomplete'
import { Button } from '@/components/ui/button'
import { discoveryQueries } from '@/features/discovery/api/queries'
import type { SearchSuggestion } from '@/types/listing'

function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])
  return debounced
}

function formatCategoryContext(item: SearchSuggestion): string | null {
  if (!item.category) return null
  const root = item.parentsCategory.at(-1)
  return root ? `${root.name} › ${item.category.name}` : item.category.name
}

export function Header() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)

  const trimmed = query.trim()
  const debouncedQuery = useDebouncedValue(trimmed, 250)

  const { data: suggestions = [] } = useQuery({
    ...discoveryQueries.suggestions(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
    placeholderData: keepPreviousData,
  })

  const visibleSuggestions = trimmed.length >= 2 ? suggestions : []

  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsOpen(false)
    navigate({
      to: '/search',
      search: {
        q: trimmed || undefined,
        page: 1,
      },
    })
  }

  return (
    <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-md">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6 md:h-20 md:grid-cols-[1fr_minmax(0,38rem)_1fr] md:gap-6 md:py-0 lg:px-8">
        <Link
          to="/"
          className="justify-self-start rounded-md text-xl font-semibold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Store
        </Link>

        <form
          onSubmit={handleSubmit}
          className="order-last col-span-2 w-full md:order-none md:col-span-1"
        >
          <Autocomplete
            items={visibleSuggestions}
            value={query}
            onValueChange={setQuery}
            open={isOpen && trimmed.length >= 2}
            onOpenChange={setIsOpen}
            itemToStringValue={(item) => item.query}
            filter={null}
          >
            <AutocompleteInput
              size="lg"
              showClear
              startAddon={<Search aria-hidden="true" className="size-4" />}
              placeholder="I search..."
              aria-label="Search"
              className="rounded-xl bg-card shadow-xs"
            />

            <AutocompletePopup>
              <AutocompleteEmpty>
                Press Enter to search &ldquo;{trimmed}&rdquo;
              </AutocompleteEmpty>
              <AutocompleteList>
                {(item: SearchSuggestion) => {
                  const categoryHint = formatCategoryContext(item)

                  return (
                    <AutocompleteItem
                      key={item.id}
                      value={item}
                      className="justify-between gap-4"
                      render={
                        <Link
                          to="/search"
                          search={{
                            q: item.query,
                            category: item.category?.slug,
                            page: 1,
                          }}
                          onClick={() => setIsOpen(false)}
                        />
                      }
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <Search className="size-3.5 shrink-0 text-muted-foreground" />
                        <span className="truncate">{item.query}</span>
                      </span>

                      {categoryHint ? (
                        <span className="hidden max-w-52 shrink-0 truncate text-xs text-muted-foreground sm:inline">
                          {categoryHint}
                        </span>
                      ) : null}
                    </AutocompleteItem>
                  )
                }}
              </AutocompleteList>
            </AutocompletePopup>
          </Autocomplete>
        </form>

        <nav
          aria-label="Primary actions"
          className="flex shrink-0 items-center gap-2 justify-self-end"
        >
          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="hidden sm:inline-flex"
            disabled
          >
            <User className="size-4" />
            <span>Sign in</span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            className="h-auto min-w-12 flex-col gap-1 rounded-xl px-2 py-1.5 text-primary hover:bg-primary/10 sm:hidden"
            disabled
          >
            <CirclePlus className="size-5" />
            <span className="text-[10px] leading-none font-medium">
              Post ad
            </span>
          </Button>

          <Button
            type="button"
            size="lg"
            className="hidden sm:inline-flex"
            disabled
          >
            <Plus className="size-4" />
            <span>Post ad</span>
          </Button>
        </nav>
      </div>
    </header>
  )
}
