export interface ImageItem {
  id: string
  url: string
  alt?: string
}

export interface QaItem {
  question: string
  answer: string
}

export type ImageField = 'hero_images' | 'carousel_images' | 'thumbnail_images'

export interface WeddingSiteContent {
  content: Record<string, string>
  q_and_a: QaItem[]
  hero_images: ImageItem[]
  carousel_images: ImageItem[]
  thumbnail_images: ImageItem[]
  gallery_images: Record<string, ImageItem[]>
  event_details: Record<string, unknown>
  socials: Record<string, unknown>
  wedding_date: string | null
  post_status?: string
  published_at?: string | null
}

export interface WeddingSiteRow {
  id: string
  slug: string
  user_id: string
  project_id: string
  content: WeddingSiteContent
}

export interface UserDesignRow {
  slug: string
  user_id: string
  content: Record<string, string>
  q_and_a: QaItem[]
  hero_images: ImageItem[]
  carousel_images: ImageItem[]
  thumbnail_images: ImageItem[]
  gallery_images: Record<string, ImageItem[]>
  event_details: Record<string, unknown>
  socials: Record<string, unknown>
  wedding_date: string | null
}

export interface CreateWeddingDraftResult {
  project_id: string
  site_id: string
  slug: string
}
