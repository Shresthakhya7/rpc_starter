<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useSupabase } from '../../composables/useSupabase'
import { isGuestLiveRoute } from '../../utils/isGuestLiveRoute'
import type { ImageItem, UserDesignRow } from '../../types/design'

const route = useRoute()
const galleries = ref<Record<string, ImageItem[]>>({})
const errorMessage = ref<string | null>(null)

async function fetchGalleries(): Promise<void> {
  if (String(route.name) === 'designs-slug') return

  const slug = String(route.params.weddingLink ?? route.params.slug ?? '')
  const { data, error } = await useSupabase()
    .from('user_designs')
    .select('gallery_images')
    .eq('slug', slug)
    .single<Pick<UserDesignRow, 'gallery_images'>>()

  if (error || !data) {
    errorMessage.value = error?.message ?? 'Could not load galleries'
    return
  }
  galleries.value = data.gallery_images ?? {}
}

onMounted(() => {
  if (!isGuestLiveRoute(route.name)) {
    fetchGalleries();
  }
})
</script>

<template>
  <section class="card">
    <h2>Galleries</h2>
    <p v-if="errorMessage" class="muted">
      {{ errorMessage }}
    </p>
    <p v-else-if="!Object.keys(galleries).length" class="muted">
      No galleries loaded.
    </p>
    <div v-for="(items, name) in galleries" :key="name" class="card">
      <h3>{{ name }}</h3>
      <p class="muted">
        {{ items.length }} image(s)
      </p>
      <GalleryUpload :slug="String(route.params.weddingLink ?? route.params.slug ?? '')" :gallery-key="String(name)" />
    </div>
  </section>
</template>
