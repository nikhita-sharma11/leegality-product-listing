export interface ProductSummary {
  id: number
  title: string
  price: number
  rating: number
  category: string
  thumbnail: string
  brand?: string
}

export interface Review {
  rating: number
  comment: string
  date: string
  reviewerName: string
}

export interface Product extends ProductSummary {
  description: string
  images: string[]
  reviews: Review[]
}

export interface Category {
  slug: string
  name: string
}
