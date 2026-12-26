import {createClient} from '@sanity/client'

const projectId = process.env.PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.PUBLIC_SANITY_DATASET || process.env.SANITY_STUDIO_DATASET || 'production'
const token = process.env.SANITY_API_TOKEN

if (!projectId || !token) {
  console.error('Please set PUBLIC_SANITY_PROJECT_ID and SANITY_API_TOKEN before running this script.')
  process.exit(1)
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: '2026-03-01',
  token,
  useCdn: false,
})

const CATEGORIES = [
  {name: 'Religious Statues', slug: 'religious-statues', sortOrder: 1},
  {name: 'Home Decor', slug: 'home-decor', sortOrder: 2},
  {name: 'Decorative Figurines', slug: 'decorative-figurines', sortOrder: 3},
  {name: 'Festive Decoration', slug: 'festive-decoration', sortOrder: 4},
  {name: 'Antique Collectibles', slug: 'antique-collectibles', sortOrder: 5},
  {name: 'Herbal Soaps & Powders', slug: 'herbal-soaps-and-powders', sortOrder: 6},
]

async function seed() {
  console.log('Seeding Site settings...')
  await client.createOrReplace({
    _id: 'siteSettings',
    _type: 'siteSettings',
    businessName: 'Morya Arts & Decoration',
    whatsappNumber: '919405610529',
    phones: ['9405610529', '7776076076'],
    address:
      '18/3D, Opp Ganesh Colony, Morya Group Mitra Mandal, Ghondalenagar, Hadapsar, Pune - 411028',
    tagline: 'Bring Tradition | Add Beauty | Create Positive Vibes',
    aboutTagline: 'Traditional Decor for a Better Tomorrow',
  })

  console.log('Seeding Categories...')
  for (const cat of CATEGORIES) {
    const existing = await client.fetch<{_id: string} | null>(
      `*[_type == "category" && slug.current == $slug][0]{_id}`,
      {slug: cat.slug}
    )

    if (existing?._id) {
      await client
        .patch(existing._id)
        .set({name: cat.name, sortOrder: cat.sortOrder})
        .commit()
      console.log(`  Updated category: ${cat.name}`)
    } else {
      await client.create({
        _type: 'category',
        name: cat.name,
        slug: {_type: 'slug', current: cat.slug},
        sortOrder: cat.sortOrder,
      })
      console.log(`  Created category: ${cat.name}`)
    }
  }

  console.log('Done. Add your real products and photos inside Sanity Studio.')
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
