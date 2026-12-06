<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useDesignStore } from '../../stores/useDesignStore'
import { saveImageField } from '../../composables/useDesignImageService'

const route = useRoute()
const store = useDesignStore()
const heading = ref('')
const status = ref('')

onMounted(async () => {
  await store.load(String(route.params.weddingLink))
  heading.value = store.content.heading ?? ''
})

async function saveHeading(): Promise<void> {
  await store.writeContentKey('heading', heading.value)
  status.value = 'Heading saved.'
}

async function addHero(): Promise<void> {
  const next = await saveImageField(store.slug!, 'hero_images', {
    id: `hero-${Date.now()}`,
    url: '/images/hero-new.jpg',
    alt: 'New hero',
  })
  store.updateImageField('hero_images', next)
  status.value = `Hero images: ${next.length}`
}
</script>

<template>
  <main>
    <p>
      <NuxtLink to="/">
        Home
      </NuxtLink>
    </p>
    <h1>Owner editor</h1>
    <p v-if="!store.loaded" class="muted">
      Loading…
    </p>
    <template v-else>
      <p class="muted">
        slug {{ store.slug }} · site {{ store.siteId }}
      </p>
      <section class="card stack">
        <label for="heading">Heading</label>
        <input id="heading" v-model="heading" type="text">
        <button type="button" @click="saveHeading">
          Save heading
        </button>
        <button type="button" @click="addHero">
          Add hero image
        </button>
        <p v-if="status" class="muted">
          {{ status }}
        </p>
      </section>
      <GalleryWrapper />
    </template>
  </main>
</template>
