<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchDesignFields } from '../../composables/useDesignFieldsService'
import type { WeddingSiteRow } from '../../types/design'

const route = useRoute()
const site = ref<WeddingSiteRow | null>(null)
const errorMessage = ref<string | null>(null)

onMounted(async () => {
  try {
    site.value = await fetchDesignFields(String(route.params.weddingLink))
  }
  catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Failed to load site'
  }
})
</script>

<template>
  <main>
    <p>
      <NuxtLink to="/">
        Home
      </NuxtLink>
    </p>
    <p v-if="errorMessage" class="muted">
      {{ errorMessage }}
    </p>
    <template v-else-if="site">
      <h1>{{ site.content.content.heading }}</h1>
      <p>{{ site.content.content.welcome }}</p>
      <p class="muted">
        {{ site.content.event_details.venue }} · {{ site.content.wedding_date }}
      </p>
      <GalleryWrapper />
    </template>
    <p v-else class="muted">
      Loading…
    </p>
  </main>
</template>
