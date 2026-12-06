import { beforeEach, describe, expect, it } from 'vitest'
import { getSupabase, resetSupabase, SEED_SITE_ID, SEED_SLUG } from '../lib/fakeSupabase'
import type { WeddingSiteRow } from '../types/design'

describe('fake supabase client', () => {
  beforeEach(() => {
    resetSupabase()
  })

  it('reads the seeded wedding site and keeps gallery_images as a map of arrays', async () => {
    const { data, error } = await getSupabase()
      .from('wedding_sites')
      .select('*')
      .eq('slug', SEED_SLUG)
      .single<WeddingSiteRow>()

    expect(error).toBeNull()
    expect(data?.id).toBe(SEED_SITE_ID)
    expect(Array.isArray(data?.content.gallery_images)).toBe(false)
    expect(Array.isArray(data?.content.gallery_images.ceremony)).toBe(true)
    expect(data?.content.gallery_images.ceremony.length).toBeGreaterThan(0)
  })

  it('patch_site_content updates an allowed path and rejects privileged or unknown keys', async () => {
    const supabase = getSupabase()

    const allowed = await supabase.rpc('patch_site_content', {
      p_site_id: SEED_SITE_ID,
      p_path: ['content', 'heading'],
      p_value: 'New heading',
    })
    expect(allowed.error).toBeNull()

    const { data } = await supabase
      .from('wedding_sites')
      .select('*')
      .eq('id', SEED_SITE_ID)
      .single<WeddingSiteRow>()
    expect(data?.content.content.heading).toBe('New heading')

    const privileged = await supabase.rpc('patch_site_content', {
      p_site_id: SEED_SITE_ID,
      p_path: ['post_status'],
      p_value: 'published',
    })
    expect(privileged.error).toBeTruthy()
    expect(privileged.error?.message).toMatch(/privileged/i)

    const unknown = await supabase.rpc('patch_site_content', {
      p_site_id: SEED_SITE_ID,
      p_path: ['not_a_real_path'],
      p_value: 1,
    })
    expect(unknown.error).toBeTruthy()
    expect(unknown.error?.message).toMatch(/unknown path/i)
  })

  it('create_wedding_draft returns project_id, site_id, and slug', async () => {
    const { data, error } = await getSupabase().rpc('create_wedding_draft', {
      p_title: 'Sam and Riley',
    })
    expect(error).toBeNull()
    expect(data).toEqual(expect.objectContaining({
      project_id: expect.any(String),
      site_id: expect.any(String),
      slug: expect.any(String),
    }))
  })
})
