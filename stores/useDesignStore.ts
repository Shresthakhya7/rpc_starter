import { defineStore } from 'pinia'
import type { ImageField, ImageItem, QaItem, WeddingSiteContent } from '../types/design'
import {
  fetchDesignFields,
  patchContentKeyByRoute,
  updateDesignByField,
  updateDesignImagesByRoute,
  updateDesignQaByRoute,
} from '../composables/useDesignFieldsService'

interface DesignState {
  slug: string | null
  siteId: string | null
  userId: string | null
  content: Record<string, string>
  qAndA: QaItem[]
  heroImages: ImageItem[]
  carouselImages: ImageItem[]
  thumbnailImages: ImageItem[]
  galleryImages: Record<string, ImageItem[]>
  eventDetails: Record<string, unknown>
  socials: Record<string, unknown>
  weddingDate: string | null
  loaded: boolean
}

function emptyState(): DesignState {
  return {
    slug: null,
    siteId: null,
    userId: null,
    content: {},
    qAndA: [],
    heroImages: [],
    carouselImages: [],
    thumbnailImages: [],
    galleryImages: {},
    eventDetails: {},
    socials: {},
    weddingDate: null,
    loaded: false,
  }
}

function applyContent(state: DesignState, content: WeddingSiteContent): void {
  state.content = { ...content.content }
  state.qAndA = content.q_and_a
  state.heroImages = content.hero_images
  state.carouselImages = content.carousel_images
  state.thumbnailImages = content.thumbnail_images
  state.galleryImages = content.gallery_images
  state.eventDetails = content.event_details
  state.socials = content.socials
  state.weddingDate = content.wedding_date
}

export const useDesignStore = defineStore('design', {
  state: (): DesignState => emptyState(),
  actions: {
    async load(weddingLink: string): Promise<void> {

      // resets id before fetching new wedding site

      this.siteId = null
      this.userId = null
      this.loaded = false
      // Intentionally does not clear siteId / userId before fetching.
      const row = await fetchDesignFields(weddingLink)
      this.slug = row.slug
      this.siteId = row.id
      this.userId = row.user_id
      applyContent(this, row.content)
      this.loaded = true
    },

    async writeContentKey(key: string, value: string): Promise<void> {

      if (!this.siteId) {
        throw new Error('Site not loaded')
      }

      await patchContentKeyByRoute(this.siteId, key, value)
      this.content = { ...this.content, [key]: value }
    },

    async writeQa(qa: QaItem[]): Promise<void> {
      if (!this.siteId) {
        throw new Error('Site not loaded')
      }

      await updateDesignQaByRoute(this.siteId, qa)
      this.qAndA = qa
    },

    async writeImages(imageType: ImageField, images: ImageItem[]): Promise<void> {

      if (!this.siteId) {
        throw new Error('Site not loaded')
      }

      await updateDesignImagesByRoute(this.siteId, imageType, images)
      this.updateImageField(imageType, images)
    },

    async writeField(field: string, value: unknown): Promise<void> {
      if (!this.siteId) {
        throw new Error('Site not loaded')
      }

      await updateDesignByField(this.siteId, field, value)
      if (field === 'wedding_date') this.weddingDate = value as string | null
      if (field === 'event_details') this.eventDetails = value as Record<string, unknown>
      if (field === 'socials') this.socials = value as Record<string, unknown>
    },

    updateImageField(imageType: ImageField, images: ImageItem[]): void {
      if (imageType === 'hero_images') this.heroImages = images
      if (imageType === 'carousel_images') this.carouselImages = images
      if (imageType === 'thumbnail_images') this.thumbnailImages = images
    },
  },
})
