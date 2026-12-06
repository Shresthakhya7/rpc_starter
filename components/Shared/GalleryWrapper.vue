<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { useSupabase } from "../../composables/useSupabase";
import { isGuestLiveRoute } from "../../utils/isGuestLiveRoute";
import type { ImageItem } from "../../types/design";
import { useDesignStore } from "../../stores/useDesignStore";

const route = useRoute();
const designStore = useDesignStore();

const galleries = ref<Record<string, ImageItem[]>>({});
const errorMessage = ref<string | null>(null);

async function fetchGalleries(): Promise<void> {
  if (String(route.name) === "designs-slug") return;

  //get siteId for pinia store
  const siteId = designStore.siteId;
  if (!siteId) {
    errorMessage.value = "Site not loaded";
    return;
  }

  //read gallery_images from wedding_sites
  const { data, error } = await useSupabase()
    .from("wedding_sites")
    .select("content")
    .eq("id", siteId)
    .single<{ content: { gallery_images?: Record<string, ImageItem[]> } }>();

  if (error || !data) {
    errorMessage.value = error?.message ?? "Could not load galleries";
    return;
  }

  //extract gallery_images from content
  galleries.value = data.content.gallery_images ?? {};
}

onMounted(() => {
  if (!isGuestLiveRoute(route.name)) {
    fetchGalleries();
  }
});
</script>

<template>
  <section class="card">
    <h2>Galleries</h2>
    <p v-if="errorMessage" class="muted">
      {{ errorMessage }}
    </p>
    <p v-else-if="!Object.keys(galleries).length" class="muted">No galleries loaded.</p>
    <div v-for="(items, name) in galleries" :key="name" class="card">
      <h3>{{ name }}</h3>
      <p class="muted">{{ items.length }} image(s)</p>
      <GalleryUpload
        v-if="designStore.siteId"
        :site-id="designStore.siteId"
        :gallery-key="String(name)"
      />
    </div>
  </section>
</template>
