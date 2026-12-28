// @path scripts/seed.ts
// @why The main promise has a catch that sets a failing exit code, and the client always disconnects.
import process from 'node:process'

type CategorySeed = { slug: string, name: string }

declare const prisma: {
  category: {
    upsert: (args: {
      where: { slug: string }
      create: CategorySeed
      update: { name: string }
    }) => Promise<CategorySeed>
  }
  $disconnect: () => Promise<void>
}

const categories: CategorySeed[] = [
  { slug: 'coffee', name: 'Coffee' },
  { slug: 'tea', name: 'Tea' },
  { slug: 'equipment', name: 'Equipment' },
]

async function main() {
  await Promise.all(
    categories.map(category =>
      prisma.category.upsert({
        where: { slug: category.slug },
        create: category,
        update: { name: category.name },
      }),
    ),
  )

  console.log(`Seeded ${categories.length} categories`)
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())

export {}
