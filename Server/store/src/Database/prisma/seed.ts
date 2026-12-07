import { hash } from 'argon2'
import { faker } from '@faker-js/faker'
import { PrismaPg } from '@prisma/adapter-pg'
import { config } from 'dotenv'
import { fileURLToPath } from 'node:url'
import { PrismaClient } from '../generated/prisma/client.js'

config({ path: fileURLToPath(new URL('../.env', import.meta.url)) })

const connectionString = process.env.DATABASE_URL
if (!connectionString) {
  throw new Error('DATABASE_URL is not set')
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
})

const usersCount = 12
const listingsPerUser = 4
const demoPassword = 'Demo12345!'
const cities = ['New York', 'London', 'Toronto', 'Berlin', 'Sydney']

type AttributeSeed = {
  key: string
  label: string
  type: 'text' | 'number' | 'select' | 'boolean'
  filterable: boolean
  searchable: boolean
  options: string[]
  unit: string | null
}

type CategorySeed = {
  slug: string
  name: string
  parentSlug?: string
  titleExamples?: string[]
  priceRange?: { min: number; max: number }
  attributes: AttributeSeed[]
}

type ListingCategorySeed = CategorySeed & {
  titleExamples: string[]
  priceRange: { min: number; max: number }
}

const categorySeeds: CategorySeed[] = [
  {
    slug: 'electronics',
    name: 'Electronics',
    attributes: [],
  },
  {
    slug: 'home-living',
    name: 'Home & Living',
    attributes: [],
  },
  {
    slug: 'sports-outdoors',
    name: 'Sports & Outdoors',
    attributes: [],
  },
  {
    slug: 'smartphones',
    name: 'Smartphones',
    parentSlug: 'electronics',
    titleExamples: ['iPhone', 'Galaxy', 'Pixel', 'OnePlus'],
    priceRange: { min: 5000, max: 150000 },
    attributes: [
      { key: 'brand', label: 'Brand', type: 'select', filterable: true, searchable: true, options: ['Apple', 'Samsung', 'Google', 'OnePlus'], unit: null },
      { key: 'condition', label: 'Condition', type: 'select', filterable: true, searchable: false, options: ['New', 'Like new', 'Good'], unit: null },
      { key: 'storage_gb', label: 'Storage', type: 'number', filterable: true, searchable: false, options: [], unit: 'GB' },
      { key: 'color', label: 'Color', type: 'select', filterable: true, searchable: false, options: ['Black', 'White', 'Blue', 'Green'], unit: null },
      { key: 'has_box', label: 'Original box included', type: 'boolean', filterable: true, searchable: false, options: [], unit: null },
    ],
  },
  {
    slug: 'laptops',
    name: 'Laptops',
    parentSlug: 'electronics',
    titleExamples: ['MacBook', 'ThinkPad', 'ZenBook', 'IdeaPad'],
    priceRange: { min: 15000, max: 250000 },
    attributes: [
      { key: 'brand', label: 'Brand', type: 'select', filterable: true, searchable: true, options: ['Apple', 'Lenovo', 'ASUS', 'HP', 'Acer'], unit: null },
      { key: 'condition', label: 'Condition', type: 'select', filterable: true, searchable: false, options: ['New', 'Like new', 'Good'], unit: null },
      { key: 'ram_gb', label: 'Memory', type: 'number', filterable: true, searchable: false, options: [], unit: 'GB' },
      { key: 'storage_gb', label: 'Storage', type: 'number', filterable: true, searchable: false, options: [], unit: 'GB' },
      { key: 'screen_inches', label: 'Screen size', type: 'number', filterable: true, searchable: false, options: [], unit: 'in' },
    ],
  },
  {
    slug: 'appliances',
    name: 'Home appliances',
    parentSlug: 'home-living',
    titleExamples: ['Refrigerator', 'Vacuum cleaner', 'Coffee machine', 'Washing machine'],
    priceRange: { min: 3000, max: 180000 },
    attributes: [
      { key: 'brand', label: 'Brand', type: 'select', filterable: true, searchable: true, options: ['Bosch', 'LG', 'Samsung', 'Beko', 'Philips'], unit: null },
      { key: 'condition', label: 'Condition', type: 'select', filterable: true, searchable: false, options: ['New', 'Like new', 'Good'], unit: null },
      { key: 'appliance_type', label: 'Appliance type', type: 'select', filterable: true, searchable: false, options: ['Kitchen', 'Home care', 'Cleaning'], unit: null },
      { key: 'power_w', label: 'Power', type: 'number', filterable: true, searchable: false, options: [], unit: 'W' },
      { key: 'has_warranty', label: 'Warranty included', type: 'boolean', filterable: true, searchable: false, options: [], unit: null },
    ],
  },
  {
    slug: 'furniture',
    name: 'Furniture',
    parentSlug: 'home-living',
    titleExamples: ['Sofa', 'Desk', 'Armchair', 'Wardrobe'],
    priceRange: { min: 1000, max: 200000 },
    attributes: [
      { key: 'material', label: 'Material', type: 'select', filterable: true, searchable: false, options: ['Wood', 'Metal', 'Fabric', 'Leather'], unit: null },
      { key: 'condition', label: 'Condition', type: 'select', filterable: true, searchable: false, options: ['New', 'Like new', 'Good'], unit: null },
      { key: 'width_cm', label: 'Width', type: 'number', filterable: true, searchable: false, options: [], unit: 'cm' },
      { key: 'color', label: 'Color', type: 'select', filterable: true, searchable: false, options: ['White', 'Black', 'Gray', 'Brown'], unit: null },
    ],
  },
  {
    slug: 'bicycles',
    name: 'Bicycles',
    parentSlug: 'sports-outdoors',
    titleExamples: ['Mountain bike', 'City bike', 'Road bike', 'Kids bike'],
    priceRange: { min: 5000, max: 120000 },
    attributes: [
      { key: 'brand', label: 'Brand', type: 'select', filterable: true, searchable: true, options: ['Trek', 'Giant', 'Specialized', 'Cannondale'], unit: null },
      { key: 'condition', label: 'Condition', type: 'select', filterable: true, searchable: false, options: ['New', 'Like new', 'Good'], unit: null },
      { key: 'frame_size_cm', label: 'Frame size', type: 'number', filterable: true, searchable: false, options: [], unit: 'cm' },
      { key: 'gears', label: 'Number of gears', type: 'number', filterable: true, searchable: false, options: [], unit: null },
      { key: 'has_disc_brakes', label: 'Disc brakes', type: 'boolean', filterable: true, searchable: false, options: [], unit: null },
    ],
  },
]

function generateAttributeValue(attribute: AttributeSeed) {
  switch (attribute.type) {
    case 'select':
      return faker.helpers.arrayElement(attribute.options)
    case 'boolean':
      return faker.datatype.boolean()
    case 'number':
      if (attribute.key === 'storage_gb') return faker.helpers.arrayElement([128, 256, 512, 1024])
      if (attribute.key === 'ram_gb') return faker.helpers.arrayElement([8, 16, 32, 64])
      if (attribute.key === 'screen_inches') return faker.number.float({ min: 13, max: 17, fractionDigits: 1 })
      if (attribute.key === 'power_w') return faker.number.int({ min: 300, max: 2500 })
      if (attribute.key === 'width_cm') return faker.number.int({ min: 40, max: 280 })
      if (attribute.key === 'frame_size_cm') return faker.number.int({ min: 13, max: 23 })
      if (attribute.key === 'gears') return faker.helpers.arrayElement([1, 7, 18, 21, 24])
      return faker.number.int({ min: 1, max: 100 })
    case 'text':
      return faker.lorem.words(2)
  }
}

function generateListingAttributes(category: ListingCategorySeed) {
  return Object.fromEntries(
    category.attributes.map((attribute) => [attribute.key, generateAttributeValue(attribute)]),
  )
}

async function seedCategories() {
  const seededCategories = new Map<string, { id: number; seed: CategorySeed }>()

  for (const seed of categorySeeds) {
    const category = await prisma.$transaction(async (tx) => {
      const savedCategory = await tx.category.upsert({
        where: { slug: seed.slug },
        create: { slug: seed.slug, name: seed.name },
        update: { name: seed.name },
      })

      await tx.categoryAttribute.deleteMany({
        where: { categoryId: savedCategory.id },
      })

      if (seed.attributes.length > 0) {
        await tx.categoryAttribute.createMany({
          data: seed.attributes.map((attribute) => ({
            ...attribute,
            categoryId: savedCategory.id,
          })),
        })
      }

      return savedCategory
    })

    seededCategories.set(seed.slug, { id: category.id, seed })
  }

  const categories = [...seededCategories.values()]
  const categoryIdsBySlug = new Map(categories.map((category) => [category.seed.slug, category.id]))

  for (const category of categories) {
    const parentId = category.seed.parentSlug
      ? categoryIdsBySlug.get(category.seed.parentSlug)
      : undefined

    if (category.seed.parentSlug && parentId === undefined) {
      throw new Error(`Unknown parent category slug: ${category.seed.parentSlug}`)
    }

    await prisma.category.update({
      where: { id: category.id },
      data: {
        parents: {
          set: parentId === undefined ? [] : [{ id: parentId }],
        },
      },
    })
  }

  return categories
}

async function seedUsers() {
  const password = await hash(demoPassword)
  const users = []

  for (let index = 1; index <= usersCount; index += 1) {
    const email = `seed.user.${index}@example.test`
    const user = await prisma.user.upsert({
      where: { email },
      create: {
        username: `demo_user_${String(index).padStart(2, '0')}`,
        email,
        password,
        city: faker.helpers.arrayElement(cities),
        description: faker.lorem.sentences({ min: 1, max: 2 }),
        rating: faker.number.int({ min: 10, max: 50 }) / 10,
      },
      update: {
        password,
        city: faker.helpers.arrayElement(cities),
        description: faker.lorem.sentences({ min: 1, max: 2 }),
      },
    })
    users.push(user)
  }

  return users
}

async function seedListings(users: Awaited<ReturnType<typeof seedUsers>>, categories: Awaited<ReturnType<typeof seedCategories>>) {
  const listings = []
  const statuses = ['active', 'active', 'active', 'reserved', 'sold', 'draft'] as const
  const listingCategories = categories.filter(
    (category): category is { id: number; seed: ListingCategorySeed } =>
      category.seed.titleExamples !== undefined && category.seed.priceRange !== undefined,
  )

  for (const [userIndex, user] of users.entries()) {
    for (let listingIndex = 0; listingIndex < listingsPerUser; listingIndex += 1) {
      const category = faker.helpers.arrayElement(listingCategories)
      const title = `${faker.helpers.arrayElement(category.seed.titleExamples)} ${faker.number.int({ min: 100, max: 999 })}`
      const data = {
        title,
        price: faker.number.int(category.seed.priceRange),
        description: faker.lorem.sentences({ min: 2, max: 4 }),
        images: [`https://picsum.photos/seed/store-${userIndex}-${listingIndex}/800/600`],
        city: user.city ?? faker.helpers.arrayElement(cities),
        status: faker.helpers.arrayElement(statuses),
        attributes: generateListingAttributes(category.seed),
      }

      const existing = await prisma.listing.findFirst({
        where: { userId: user.id, title },
        select: { id: true },
      })

      const listing = existing
        ? await prisma.listing.update({
            where: { id: existing.id },
            data: {
              ...data,
              categories: { set: [{ id: category.id }] },
            },
          })
        : await prisma.listing.create({
            data: {
              ...data,
              user: { connect: { id: user.id } },
              categories: { connect: [{ id: category.id }] },
            },
          })

      listings.push(listing)
    }
  }

  return listings
}

async function seedReviews(users: Awaited<ReturnType<typeof seedUsers>>, listings: Awaited<ReturnType<typeof seedListings>>) {
  for (const listing of listings) {
    const reviewers = faker.helpers
      .shuffle(users.filter((user) => user.id !== listing.userId))
      .slice(0, 2)

    for (const reviewer of reviewers) {
      const data = {
        description: faker.helpers.arrayElement([
          'Everything went smoothly. I recommend this seller.',
          'The item matches the description. Thank you!',
          'We arranged pickup quickly and easily.',
          'The item is in great condition. I am very happy with it.',
        ]),
        rating: faker.number.int({ min: 3, max: 5 }),
      }

      await prisma.review.upsert({
        where: {
          userId_listingId: {
            userId: reviewer.id,
            listingId: listing.id,
          },
        },
        create: {
          ...data,
          user: { connect: { id: reviewer.id } },
          listing: { connect: { id: listing.id } },
        },
        update: data,
      })
    }
  }
}

async function main() {
  faker.seed(20261207)

  const categories = await seedCategories()
  const users = await seedUsers()
  const listings = await seedListings(users, categories)
  await seedReviews(users, listings)

  console.info(
    `Seed complete: ${categories.length} categories, ${users.length} users, ${listings.length} listings, ${listings.length * 2} reviews.`,
  )
  console.info(`Demo account password: ${demoPassword}`)
}

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
