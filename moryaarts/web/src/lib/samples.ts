import type {CategoryItem, ProductItem, ReviewItem, SiteSettings} from './types'

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  businessName: 'Morya Arts & Decoration',
  logo: null,
  heroHeading: 'Traditional Decor for a Better Tomorrow',
  heroSubtext:
    'Explore religious statues, home decor, decorative figurines, festive pieces, antique collectibles, and herbal soaps & powders from Hadapsar, Pune.',
  aboutStory: null,
  whatsappNumber: '919405610529',
  phones: ['9405610529', '7776076076'],
  address:
    '18/3D, Opp Ganesh Colony, Morya Group Mitra Mandal, Ghondalenagar, Hadapsar, Pune - 411028',
  tagline: 'Bring Tradition | Add Beauty | Create Positive Vibes',
  aboutTagline: 'Traditional Decor for a Better Tomorrow',
  instagramUrl: null,
  googleReviewsUrl: null,
  googleRating: null,
  googleReviewCount: null,
}

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  {_id: 'sample-cat-1', name: 'Religious Statues', slug: 'religious-statues', sortOrder: 1},
  {_id: 'sample-cat-2', name: 'Home Decor', slug: 'home-decor', sortOrder: 2},
  {_id: 'sample-cat-3', name: 'Decorative Figurines', slug: 'decorative-figurines', sortOrder: 3},
  {_id: 'sample-cat-4', name: 'Festive Decoration', slug: 'festive-decoration', sortOrder: 4},
  {_id: 'sample-cat-5', name: 'Antique Collectibles', slug: 'antique-collectibles', sortOrder: 5},
  {
    _id: 'sample-cat-6',
    name: 'Herbal Soaps & Powders',
    slug: 'herbal-soaps-and-powders',
    sortOrder: 6,
  },
]

/**
 * Real reviews are managed inside Sanity Studio ("Google Reviews").
 * We intentionally keep this empty so no fake customer reviews are ever displayed.
 */
export const DEFAULT_REVIEWS: ReviewItem[] = []

/**
 * Clearly marked sample entries shown ONLY when PUBLIC_SANITY_PROJECT_ID is not yet configured.
 * Once Sanity is connected, real published data replaces these completely.
 */
export const SAMPLE_PRODUCTS: ProductItem[] = [
  {
    _id: 'sample-prod-1',
    name: 'Sample — Seated Ganesha Idol',
    slug: 'sample-seated-ganesha-idol',
    productCode: 'SAMPLE-RS-01',
    category: DEFAULT_CATEGORIES[0],
    photos: [{alt: 'Placeholder frame for sample religious statue'}],
    status: 'available',
    price: 1850,
    material: 'Sample material (replace in Studio)',
    size: '8 inches height',
    customisable: 'yes',
    isSample: true,
  },
  {
    _id: 'sample-prod-2',
    name: 'Sample — Brass Wall Hanging Diya',
    slug: 'sample-brass-wall-hanging-diya',
    productCode: 'SAMPLE-HD-01',
    category: DEFAULT_CATEGORIES[1],
    photos: [{alt: 'Placeholder frame for sample home decor item'}],
    status: 'available',
    price: null,
    material: 'Sample material (replace in Studio)',
    size: '10 inches',
    customisable: 'no',
    isSample: true,
  },
  {
    _id: 'sample-prod-3',
    name: 'Sample — Ubtan Herbal Bath Powder',
    slug: 'sample-ubtan-herbal-bath-powder',
    productCode: 'SAMPLE-HS-01',
    category: DEFAULT_CATEGORIES[5],
    photos: [{alt: 'Placeholder frame for sample herbal powder'}],
    status: 'out_of_stock',
    price: 220,
    weightOrPackSize: '100 g pack',
    ingredients: 'Sample ingredients list — replace in Sanity Studio with actual ingredients.',
    customisable: 'no',
    isSample: true,
  },
]
