export type ProductStatus = 'available' | 'out_of_stock' | 'hidden'

export interface SanityImageWithAlt {
  asset?: {
    _ref?: string
    _id?: string
    url?: string
    metadata?: {
      lqip?: string | null
      dimensions?: {
        width: number
        height: number
        aspectRatio: number
      } | null
    } | null
  }
  alt?: string
  hotspot?: {
    x: number
    y: number
    height: number
    width: number
  }
  crop?: {
    top: number
    bottom: number
    left: number
    right: number
  }
}

export interface CategoryItem {
  _id: string
  name: string
  slug: string
  sortOrder: number
}

export interface ProductItem {
  _id: string
  name: string
  slug: string
  productCode: string
  category: {
    _id: string
    name: string
    slug: string
  }
  photos: SanityImageWithAlt[]
  status: ProductStatus
  price?: number | null
  material?: string | null
  size?: string | null
  weightOrPackSize?: string | null
  ingredients?: string | null
  customisable?: 'yes' | 'no' | null
  amazonUrl?: string | null
  flipkartUrl?: string | null
  meeshoUrl?: string | null
  isSample?: boolean
}

export interface ReviewItem {
  _id: string
  authorName: string
  rating: number
  quote: string
  dateLabel?: string | null
  sourceUrl?: string | null
}

export interface SiteSettings {
  businessName: string
  logo?: SanityImageWithAlt | null
  heroHeading?: string | null
  heroSubtext?: string | null
  aboutStory?: string | null
  whatsappNumber: string
  phones: string[]
  address: string
  tagline: string
  aboutTagline: string
  instagramUrl?: string | null
  googleReviewsUrl?: string | null
  googleRating?: number | null
  googleReviewCount?: number | null
}
