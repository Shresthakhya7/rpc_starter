import type { CreateWeddingDraftResult, ImageItem, QaItem, WeddingSiteRow } from '../types/design'
import { useSupabase } from './useSupabase'

/**
 * Owner-editor field service.
 *
 * `fetchDesignFields` already reads `wedding_sites`.
 * The write helpers below still talk to the legacy `user_designs` table
 * (and/or `patch_design_content`), keyed by slug.
 */
export async function fetchDesignFields(weddingLink: string): Promise<WeddingSiteRow> {
  const { data, error } = await useSupabase()
    .from('wedding_sites')
    .select('*')
    .eq('slug', weddingLink)
    .single<WeddingSiteRow>()

  if (error || !data) {
    throw new Error(error?.message ?? `Wedding site not found: ${weddingLink}`)
  }
  return data
}

export async function createWeddingDraft(input: { title?: string, slug?: string } = {}): Promise<CreateWeddingDraftResult> {
  const { data, error } = await useSupabase().rpc('create_wedding_draft', {
    p_title: input.title,
    p_slug: input.slug,
  })
  if (error || !data) {
    throw new Error(error?.message ?? 'create_wedding_draft failed')
  }
  return data as CreateWeddingDraftResult
}


//helper for updating wedding site content
export async function patchSiteContent(
  siteId: string,
  path: string[],
  value: unknown
): Promise<void> {
  const { error } = await useSupabase().rpc('patch_site_content', {
    p_site_id: siteId,
    p_path: path,
    p_value: value,
  })
  if (error) throw new Error(error.message)

}

export async function patchContentKeyByRoute(
  siteId: string,
  key: string,
  value: unknown
): Promise<void> {
  await patchSiteContent(siteId, ['content', key], value)
}

export async function updateDesignQaByRoute(
  siteId: string,
  qa: QaItem[]
): Promise<void> {
  await patchSiteContent(siteId, ['q_and_a'], qa)
}

export async function updateDesignImagesByRoute(
  siteId: string,
  imageType: string,
  images: ImageItem[],
): Promise<void> {
  await patchSiteContent(siteId, [imageType], images)
}

export async function updateDesignByField(
  siteId: string,
  field: string,
  value: unknown,
): Promise<void> {
  await patchSiteContent(siteId, [field], value)
}
