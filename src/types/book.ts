export interface Book {
  id: number
  title: string
  author: string
  publishYear: number
  category: string
  subCategory: string
  price: number
  rating: number
  reviewCount: number
  salesRank: number
  isFiction: boolean
  description: string
}

export interface QueryParams {
  title?: string
  author?: string
  category?: string
  minYear?: number
  maxYear?: number
  minPrice?: number
  maxPrice?: number
  minRating?: number
  isFiction?: boolean
}

export interface YearStats {
  year: number
  bookCount: number
  avgRating: number
  avgPrice: number
  totalReviews: number
}

export interface CategoryStats {
  category: string
  bookCount: number
  avgRating: number
  avgPrice: number
  avgReviewCount: number
}

export interface PriceRatingData {
  price: number
  rating: number
  reviewCount: number
  title: string
  category: string
}
