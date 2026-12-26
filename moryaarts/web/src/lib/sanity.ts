import {createClient, type SanityClient} from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'
import {defineQuery} from 'groq'
import {
  DEFAULT_CATEGORIES,
  DEFAULT_REVIEWS,
  DEFAULT_SITE_SETTINGS,
  SAMPLE_PRODUCTS,
} from './samples'
import type {
  CategoryItem,
  ProductItem,
  ReviewItem,
  SanityImageWithAlt,
  SiteSettings,
} from './types'

const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID || ''
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || 'production'
const apiVersion = import.meta.env.PUBLIC_SANITY_API_VERSION || '2026-03-01'

export const isSanityConfigured = Boolean(projectId && projectId !== 'your-project-id')

const client: SanityClient | null = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: false,
    })
  : null

const builder = client ? imageUrlBuilder(client) : null

export function getImageUrl(
  source: SanityImageWithAlt | null | undefined,
  options: {width?: number; height?: number; quality?: number} = {}
): string | null {
  if (!source) return null
  if (builder && source.asset?._ref) {
    let img = builder.image(source).auto('format').fit('max')
    if (options.width) img = img.width(options.width)
    if (options.height) img = img.height(options.height)
    if (options.quality) img = img.quality(options.quality)
    return img.url()
  }
  if (source.asset?.url) {
    return source.asset.url
  }
  return null
}

export function getImageSrcSet(
  source: SanityImageWithAlt | null | undefined,
  widths: number[] = [400, 640, 800]
): string | undefined {
  if (!builder || !source?.asset?._ref) return undefined
  return widths
    .map((w) => {
      const url = builder.image(source).auto('format').fit('max').width(w).quality(80).url()
      return `${url} ${w}w`
    })
    .join(', ')
}

const SITE_SETTINGS_QUERY = defineQuery(`
  *[_id == "siteSettings"][0]{
    businessName,
    logo{
      asset,
      alt,
      hotspot,
      crop
    },
    heroHeading,
    heroSubtext,
    aboutStory,
    whatsappNumber,
    phones,
    address,
    tagline,
    aboutTagline,
    instagramUrl,
    googleReviewsUrl,
    googleRating,
    googleReviewCount
  }
`)

const CATEGORIES_QUERY = defineQuery(`
  *[_type == "category" && defined(slug.current)] | order(sortOrder asc, name asc){
    _id,
    name,
    "slug": slug.current,
    sortOrder
  }
`)

const PRODUCTS_QUERY = defineQuery(`
  *[_type == "product" && defined(slug.current) && status != "hidden"] | order(name asc){
    _id,
    name,
    "slug": slug.current,
    productCode,
    category->{
      _id,
      name,
      "slug": slug.current
    },
    photos[]{
      asset,
      alt,
      hotspot,
      crop
    },
    status,
    price,
    material,
    size,
    weightOrPackSize,
    ingredients,
    customisable,
    amazonUrl,
    flipkartUrl,
    meeshoUrl
  }
`)

const REVIEWS_QUERY = defineQuery(`
  *[_type == "review"] | order(_createdAt desc){
    _id,
    authorName,
    rating,
    quote,
    dateLabel,
    sourceUrl
  }
`)

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!client) return DEFAULT_SITE_SETTINGS
  try {
    const data = await client.fetch<Partial<SiteSettings> | null>(SITE_SETTINGS_QUERY)
    if (!data) return DEFAULT_SITE_SETTINGS
    return {
      businessName: data.businessName || DEFAULT_SITE_SETTINGS.businessName,
      logo: data.logo ?? null,
      heroHeading: data.heroHeading || DEFAULT_SITE_SETTINGS.heroHeading,
      heroSubtext: data.heroSubtext || DEFAULT_SITE_SETTINGS.heroSubtext,
      aboutStory: data.aboutStory || null,
      whatsappNumber: data.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber,
      phones:
        Array.isArray(data.phones) && data.phones.length > 0
          ? data.phones
          : DEFAULT_SITE_SETTINGS.phones,
      address: data.address || DEFAULT_SITE_SETTINGS.address,
      tagline: data.tagline || DEFAULT_SITE_SETTINGS.tagline,
      aboutTagline: data.aboutTagline || DEFAULT_SITE_SETTINGS.aboutTagline,
      instagramUrl: data.instagramUrl || null,
      googleReviewsUrl: data.googleReviewsUrl || null,
      googleRating: typeof data.googleRating === 'number' ? data.googleRating : null,
      googleReviewCount:
        typeof data.googleReviewCount === 'number' ? data.googleReviewCount : null,
    }
  } catch (err) {
    console.warn('[sanity] Failed to fetch site settings, using defaults:', err)
    return DEFAULT_SITE_SETTINGS
  }
}

export async function getCategories(): Promise<CategoryItem[]> {
  if (!client) return DEFAULT_CATEGORIES
  try {
    const data = await client.fetch<CategoryItem[]>(CATEGORIES_QUERY)
    return Array.isArray(data) ? data : []
  } catch (err) {
    console.warn('[sanity] Failed to fetch categories:', err)
    return []
  }
}

export async function getProducts(): Promise<ProductItem[]> {
  if (!client) return SAMPLE_PRODUCTS
  try {
    const data = await client.fetch<ProductItem[]>(PRODUCTS_QUERY)
    return Array.isArray(data) ? data.filter((item) => item.status !== 'hidden') : []
  } catch (err) {
    console.warn('[sanity] Failed to fetch products:', err)
    return []
  }
}

export async function getReviews(): Promise<ReviewItem[]> {
  if (!client) return DEFAULT_REVIEWS
  try {
    const data = await client.fetch<ReviewItem[]>(REVIEWS_QUERY)
    return Array.isArray(data) ? data : []
  } catch (err) {
    console.warn('[sanity] Failed to fetch reviews:', err)
    return []
  }
}

export function formatPrice(price?: number | null): string {
  if (typeof price !== 'number' || Number.isNaN(price)) {
    return 'Price on request'
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: price % 1 === 0 ? 0 : 2,
  }).format(price)
}

export function buildMapsUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
}
