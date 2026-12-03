import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type {
  CategoryFacet,
  CategoryNode,
  CategoryRef,
  EntityId,
  ListingDetail,
  ListingSummary,
  SearchSuggestion,
} from '@/types/listing'
import type { ListingSearchParams } from '../schemas/search-params'

export type PaginatedListings = {
  items: ListingSummary[]
  total: number
  page: number
  totalPages: number
  categoryContext: CategoryNode | null
  facets: {
    categories: CategoryFacet[]
  }
}

export type ListingQueryParams = Partial<ListingSearchParams> & {
  limit?: number
}

export const discoveryKeys = {
  all: ['discovery'] as const,
  categoryContext: (slug?: string) =>
    [...discoveryKeys.all, 'category', slug ?? 'roots'] as const,
  lists: () => [...discoveryKeys.all, 'lists'] as const,
  list: (params: ListingQueryParams) =>
    [...discoveryKeys.lists(), params] as const,
  details: () => [...discoveryKeys.all, 'details'] as const,
  detail: (id: EntityId) => [...discoveryKeys.details(), id] as const,
  suggestions: (q: string) => [...discoveryKeys.all, 'suggestions', q] as const,
  cities: () => [...discoveryKeys.all, 'cities'] as const,
}

export const discoveryQueries = {
  categoryContext: (slug?: string) =>
    queryOptions({
      queryKey: discoveryKeys.categoryContext(slug),
      queryFn: async ({ signal }): Promise<CategoryNode> => {
        if (!slug) {
          const roots = await api.get<CategoryRef[]>('/categories/roots', {
            signal,
          })
          return { current: null, parents: [], children: roots }
        }
        return api.get<CategoryNode>(`/categories/${slug}`, { signal })
      },
      staleTime: 5 * 60_000,
    }),

  listings: (params: ListingQueryParams = {}) =>
    queryOptions({
      queryKey: discoveryKeys.list(params),
      queryFn: ({ signal }) =>
        api.get<PaginatedListings>('/listings', {
          params,
          signal,
        }),
      staleTime: 30_000,
    }),

  infiniteListings: (params: Omit<ListingQueryParams, 'page'> = {}) =>
    infiniteQueryOptions({
      queryKey: [...discoveryKeys.lists(), 'infinite', params] as const,
      queryFn: ({ pageParam, signal }) =>
        api.get<PaginatedListings>('/listings', {
          params: { ...params, page: pageParam },
          signal,
        }),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
      staleTime: 30_000,
    }),

  detail: (id: EntityId) =>
    queryOptions({
      queryKey: discoveryKeys.detail(id),
      queryFn: ({ signal }) =>
        api.get<ListingDetail>(`/listings/${id}`, { signal }),
      staleTime: 30_000,
    }),

  suggestions: (q: string) =>
    queryOptions({
      queryKey: discoveryKeys.suggestions(q),
      queryFn: ({ signal }) =>
        api.get<SearchSuggestion[]>('/search/suggestions', {
          params: { q },
          signal,
        }),
      staleTime: 60_000,
    }),

  cities: () =>
    queryOptions({
      queryKey: discoveryKeys.cities(),
      queryFn: ({ signal }) => api.get<string[]>('/cities', { signal }),
      staleTime: 30 * 60_000,
    }),

  // similar
}
