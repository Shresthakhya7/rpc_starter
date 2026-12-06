<script setup lang="ts">
import { SEED_SLUG } from '../lib/fakeSupabase'
</script>

<template>
  <main>
    <h1>Wedding site starter</h1>
    <p class="muted">
      This is a local stand-in for the owner editor and guest site. Seeded wedding:
      <code>{{ SEED_SLUG }}</code>.
    </p>
    <ul>
      <li>
        <NuxtLink :to="`/user-design/${SEED_SLUG}`">
          Owner editor
        </NuxtLink>
      </li>
      <li>
        <NuxtLink :to="`/w/${SEED_SLUG}`">
          Live guest site
        </NuxtLink>
      </li>
      <li>
        <NuxtLink :to="`/designs/${SEED_SLUG}`">
          Catalog preview
        </NuxtLink>
      </li>
    </ul>
    <OnboardingWrapper />
  </main>
</template>
