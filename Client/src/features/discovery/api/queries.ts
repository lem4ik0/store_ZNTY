import { queryOptions } from '@tanstack/react-query'
import { api } from '@/lib/api'
import type {
  Category,
  EntityId,
  ListingDetail,
  ListingSummary,
} from '@/types/listing'
import type { ListingSearchParams } from '../schemas/search-params'

export type PaginatedListings = {
  items: ListingSummary[]
  total: number
  page: number
  totalPages: number
}

export type ListingQueryParams = Partial<ListingSearchParams> & {
  limit?: number
}

export const discoveryKeys = {
  all: ['discovery'] as const,
  categories: () => [...discoveryKeys.all, 'categories'] as const,
  lists: () => [...discoveryKeys.all, 'lists'] as const,
  list: (params: ListingQueryParams) =>
    [...discoveryKeys.lists(), params] as const,
  details: () => [...discoveryKeys.all, 'details'] as const,
  detail: (id: EntityId) => [...discoveryKeys.details(), id] as const,
}

export const discoveryQueries = {
  categories: () =>
    queryOptions({
      queryKey: discoveryKeys.categories(),
      queryFn: ({ signal }) => api.get<Category[]>('/categories', { signal }),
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

  detail: (id: EntityId) =>
    queryOptions({
      queryKey: discoveryKeys.detail(id),
      queryFn: ({ signal }) =>
        api.get<ListingDetail>(`/listings/${id}`, { signal }),
      staleTime: 30_000,
    }),

  // similar
}
