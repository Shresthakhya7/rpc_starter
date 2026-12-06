<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <main>
    <p>
      <NuxtLink to="/">
        Home
      </NuxtLink>
    </p>
    <h1>Catalog preview</h1>
    <p class="muted">
      Template catalog preview for <code>{{ route.params.slug }}</code>.
      Owner galleries should not load on this route.
    </p>
    <GalleryWrapper />
  </main>
</template>
