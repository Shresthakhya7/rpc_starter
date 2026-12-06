<script setup lang="ts">
import { reactive, ref } from 'vue'
import { createWeddingDraft, updateDesignByField } from '../../composables/useDesignFieldsService'

const form = reactive({
  title: 'Sam & Riley',
  date: '2027-09-04',
  venue: 'Hilltop Chapel',
})
const status = ref('')

async function finishOnboarding(): Promise<void> {
  status.value = 'Creating draft…'
  const draft = await createWeddingDraft({ title: form.title })
  await updateDesignByField(draft.site_id, 'wedding_date', form.date)
  await updateDesignByField(draft.site_id, 'event_details', { venue: form.venue })
  status.value = `Draft ${draft.slug} saved (site ${draft.site_id}).`
}

defineExpose({ finishOnboarding, form })
</script>

<template>
  <section class="card">
    <h2>Onboarding</h2>
    <form class="stack" @submit.prevent="finishOnboarding">
      <div>
        <label for="title">Couple title</label>
        <input id="title" v-model="form.title" type="text">
      </div>
      <div>
        <label for="date">Wedding date</label>
        <input id="date" v-model="form.date" type="date">
      </div>
      <div>
        <label for="venue">Venue</label>
        <input id="venue" v-model="form.venue" type="text">
      </div>
      <button type="submit">
        Create draft
      </button>
    </form>
    <p v-if="status" class="muted">
      {{ status }}
    </p>
  </section>
</template>
