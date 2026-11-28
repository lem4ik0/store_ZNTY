export type EntityId = string

export type ListingStatus = 'draft' | 'active' | 'reserved' | 'sold'

export type AttributeDefinition = {
  key: string
  label: string
  type: 'text' | 'number' | 'select' | 'boolean'
  filterable: boolean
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
  createdAt: string
}

export type ListingDetail = ListingSummary & {
  description: string
  attributes: Record<string, string | number | boolean>
  userId: EntityId
  user: SellerSummary
  updatedAt: string
}
