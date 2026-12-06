<script setup lang="ts">
import { ref } from "vue";
import { useSupabase } from "../../composables/useSupabase";
import type { ImageItem } from "../../types/design";
import { patchSiteContent } from "../../composables/useDesignFieldsService";

const props = defineProps<{
  siteId: string;
  galleryKey: string;
}>();

const status = ref("");

async function addPlaceholder(): Promise<void> {
  const supabase = useSupabase();
  try {
    //read latest gallery data using siteId
    const { data, error } = await supabase
      .from("wedding_sites")
      .select("content")
      .eq("id", props.siteId)
      .single<{ content: { gallery_images?: Record<string, ImageItem[]> } }>();

    if (error || !data) {
      throw new Error(error?.message ?? "Gallery read failed");
    }

    const current = (data.content?.gallery_images ?? {}) as Record<string, ImageItem[]>;
    const existing = current[props.galleryKey] ?? [];
    const nextItems: ImageItem[] = [
      ...existing,
      {
        id: `photo-${Date.now()}`,
        url: `/images/${props.galleryKey}-new.jpg`,
        alt: `${props.galleryKey} photo`,
      },
    ];
    const next = { ...current, [props.galleryKey]: nextItems };

    await patchSiteContent(props.siteId, ["gallery_images"], next);

    status.value = `Saved ${nextItems.length} image(s) to ${props.galleryKey}`;
  } catch (error) {
    status.value = error instanceof Error ? error.message : "Gallery save failed";
  }
}
</script>

<template>
  <div>
    <button type="button" @click="addPlaceholder">Add placeholder photo</button>
    <p v-if="status" class="muted">
      {{ status }}
    </p>
  </div>
</template>
