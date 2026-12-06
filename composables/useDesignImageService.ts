import type { ImageField, ImageItem, UserDesignRow } from '../types/design'
import { useSupabase } from './useSupabase'
import { patchSiteContent } from './useDesignFieldsService'


/** Object key under the designs bucket. Storage may keep using the slug. */
export function imageObjectKey(slug: string, filename: string): string {
  return `designs/${slug}/${filename}`
}

/**
 * Read-modify-write for array image fields.
 * Reads from wedding_sites and saves using patchSiteContent
 */
export async function saveImageField(
  siteId: string,
  imageType: ImageField,
  nextItem: ImageItem,
): Promise<ImageItem[]> {
  const supabase = useSupabase()
  const { data, error } = await supabase
    .from('wedding_sites')
    .select('content')
    .eq('id', siteId)
    .single()

  if (error || !data) {
    throw new Error(error?.message ?? `Wedding site not found: ${siteId}`)
  }

  const content = data.content as Record<string, unknown>
  const current = (content[imageType] as ImageItem[] | undefined) ?? []
  const next = [...current, nextItem]

  await patchSiteContent (siteId, [imageType], next)
  return next
}
