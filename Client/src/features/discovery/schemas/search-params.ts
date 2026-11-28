import { z } from 'zod'

const optionalPrice = z
  .preprocess(
    (v) => (v === '' || v === null ? undefined : v),
    z.coerce.number().nonnegative().optional(),
  )
  .catch(undefined)

export const listingSearchSchema = z.object({
  q: z.string().trim().optional().catch(undefined),
  category: z.string().optional().catch(undefined),
  city: z.string().optional().catch(undefined),
  minPrice: optionalPrice,
  maxPrice: optionalPrice,
  sort: z
    .enum(['newest', 'price_asc', 'price_desc'])
    .default('newest')
    .catch('newest'),
  page: z.coerce.number().int().positive().default(1).catch(1),
})

export type ListingSearchParams = z.infer<typeof listingSearchSchema>
