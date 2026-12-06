# Redis Digital frontend take-home

Standalone starter for the **Frontend Take-Home Assignment**: cut the remaining owner-editor writes over from the legacy `user_designs` table to `wedding_sites.content`.

You work only in this kit. You will not be given access to the company application repo.

## Requirements

- Node 20 or newer
- pnpm 9 or newer

## Setup

```bash
unzip redis-digital-take-home-starter.zip
cd redis-digital-take-home
pnpm install
```

## Commands

These should already pass on the starter as given, and must pass on your submission:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Optional, if you want to click through the pages:

```bash
pnpm dev
```

Then open `/user-design/alex-and-jordan` (owner editor), `/w/alex-and-jordan` (live guest site), and `/designs/alex-and-jordan` (catalog preview).

## Fake Supabase

There is no live Supabase project, no network, and no `.env`. `composables/useSupabase.ts` wraps an in-memory client in `lib/fakeSupabase.ts`.

It supports:

- `.from(table).select(...).eq(...).single()`
- `.from(table).update(...).eq(...)`
- `.from(table).upsert(...)`
- `.rpc(name, args)`

Seed data includes one `wedding_sites` row (slug `alex-and-jordan`) and a matching `user_designs` row. `gallery_images` is an **object map of arrays**, not a flat array.

`rpc("patch_site_content", { p_site_id, p_path, p_value })` is already implemented. It accepts the allowed paths from the brief and rejects privileged keys such as `post_status` and `published_at`. You still need to call it from the write helpers — the starter’s writes go to `user_designs` / `patch_design_content`.

Do not add a real Supabase project or commit secrets.

## Folder map

```
composables/useDesignFieldsService.ts   fetch + draft + legacy writes (by slug)
composables/useDesignImageService.ts    read-modify-write for image arrays
composables/useUsersUploadService.ts    guest upload stub — do not touch
composables/useSupabase.ts              in-memory client wrapper
stores/useDesignStore.ts                slug / siteId / userId, load + writes
components/Shared/GalleryUpload.vue     named gallery writes
components/Shared/GalleryWrapper.vue    fetchGalleries() call site
components/Onboarding/Wrapper.vue       draft date/venue patch
pages/user-design/[weddingLink].vue     owner editor
pages/w/[weddingLink].vue               live guest site
pages/designs/[slug].vue                catalog preview
lib/fakeSupabase.ts                     in-memory store, RPCs, seed data
utils/isGuestLiveRoute.ts               guest-route helper
types/design.ts                         shared types
tests/                                  call-site pin + fake-client sanity tests
```

## What to submit

A zip of this kit (without `node_modules`, `.nuxt`, or `.output`), or a link to your own git repo, plus a short `NOTES.md` as described in the brief.
