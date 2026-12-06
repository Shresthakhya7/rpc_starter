<script setup lang="ts">
import { ref } from 'vue'
import { useSupabase } from '../../composables/useSupabase'
import type { ImageItem, UserDesignRow } from '../../types/design'

const props = withDefaults(defineProps<{
  table?: string
  slug: string
  galleryKey: string
}>(), {
  table: 'user_designs',
})

const status = ref('')

async function addPlaceholder(): Promise<void> {
  const supabase = useSupabase()
  const { data, error } = await supabase
    .from(props.table)
    .select('gallery_images')
    .eq('slug', props.slug)
    .single<Pick<UserDesignRow, 'gallery_images'>>()

  if (error || !data) {
    status.value = error?.message ?? 'Read failed'
    return
  }

  const current = (data.gallery_images ?? {}) as Record<string, ImageItem[]>
  const existing = current[props.galleryKey] ?? []
  const nextItems: ImageItem[] = [
    ...existing,
    {
      id: `photo-${Date.now()}`,
      url: `/images/${props.galleryKey}-new.jpg`,
      alt: `${props.galleryKey} photo`,
    },
  ]
  const next = { ...current, [props.galleryKey]: nextItems }

  const { error: writeError } = await supabase
    .from(props.table)
    .update({ gallery_images: next })
    .eq('slug', props.slug)

  status.value = writeError ? writeError.message : `Saved ${nextItems.length} image(s) to ${props.galleryKey}`
}
</script>

<template>
  <div>
    <button type="button" @click="addPlaceholder">
      Add placeholder photo
    </button>
    <p v-if="status" class="muted">
      {{ status }}
    </p>
  </div>
</template>
