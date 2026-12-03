export type EntityId = string

export type ListingStatus = 'draft' | 'active' | 'reserved' | 'sold'

export type AttributeDefinition = {
  key: string
  label: string
  type: 'text' | 'number' | 'select' | 'boolean'
  filterable: boolean
  searchable?: boolean
  options?: string[]
  unit?: string
}

export type Category = {
  id: EntityId
  slug: string
  name: string
  parentSlug: string | null
  attributes: AttributeDefinition[]
}

export type SellerSummary = {
  id: EntityId
  username: string
  avatar: string
  city: string | null
  rating: number
  createdAt: string
}

export type ListingSummary = {
  id: EntityId
  title: string
  price: number
  city: string
  images: string[]
  categorySlug: string
  status: ListingStatus
  description?: string
  createdAt: string
}

export type ListingDetail = ListingSummary & {
  description: string
  attributes: Record<string, string | number | boolean>
  userId: EntityId
  user: SellerSummary
  updatedAt: string
}

export type SearchSuggestionCategory = {
  id: EntityId
  slug: string
  name: string
}

export type SearchSuggestion = {
  id: string
  query: string
  category: SearchSuggestionCategory | null
  parentsCategory: SearchSuggestionCategory[]
}

export type CategoryRef = {
  id: EntityId
  slug: string
  name: string
}

export type CategoryNode = {
  current: Category | null
  parents: CategoryRef[]
  children: CategoryRef[]
}

export type CategoryFacet = CategoryRef & {
  count: number
}
