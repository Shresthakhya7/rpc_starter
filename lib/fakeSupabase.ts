/**
 * In-memory stand-in for the Supabase client used in this starter.
 * No network, no keys, no .env. Data resets when the process restarts
 * (and when `resetSupabase()` is called from tests).
 */
import type {
  CreateWeddingDraftResult,
  ImageItem,
  QaItem,
  UserDesignRow,
  WeddingSiteContent,
  WeddingSiteRow,
} from '../types/design'

export interface FakeError {
  message: string
}

export interface FakeResult<T = unknown> {
  data: T | null
  error: FakeError | null
}

export const SEED_SLUG = 'alex-and-jordan'
export const SEED_SITE_ID = '11111111-1111-4111-8111-111111111111'
export const SEED_USER_ID = '22222222-2222-4222-8222-222222222222'
export const SEED_PROJECT_ID = '33333333-3333-4333-8333-333333333333'

const ALLOWED_TOP_LEVEL = new Set([
  'q_and_a',
  'hero_images',
  'carousel_images',
  'thumbnail_images',
  'gallery_images',
  'event_details',
  'socials',
  'wedding_date',
])

const PRIVILEGED_KEYS = new Set(['post_status', 'published_at'])

function seedContent(): WeddingSiteContent {
  return {
    content: {
      heading: 'Alex & Jordan',
      welcome: 'Welcome to our wedding',
    },
    q_and_a: [
      { question: 'Where should we stay?', answer: 'Anywhere near the venue is perfect.' },
    ],
    hero_images: [{ id: 'hero-1', url: '/images/hero-1.jpg', alt: 'Couple' }],
    carousel_images: [{ id: 'carousel-1', url: '/images/carousel-1.jpg', alt: 'Portrait' }],
    thumbnail_images: [{ id: 'thumb-1', url: '/images/thumb-1.jpg', alt: 'Thumbnail' }],
    gallery_images: {
      ceremony: [{ id: 'ceremony-1', url: '/images/ceremony-1.jpg', alt: 'Ceremony' }],
      reception: [{ id: 'reception-1', url: '/images/reception-1.jpg', alt: 'Reception' }],
    },
    event_details: { venue: 'The Garden Hall' },
    socials: { instagram: '@alex-and-jordan' },
    wedding_date: '2027-06-12',
    post_status: 'draft',
    published_at: null,
  }
}

function seedUserDesign(content: WeddingSiteContent): UserDesignRow {
  return {
    slug: SEED_SLUG,
    user_id: SEED_USER_ID,
    content: { ...content.content },
    q_and_a: content.q_and_a.map((item) => ({ ...item })),
    hero_images: content.hero_images.map((item) => ({ ...item })),
    carousel_images: content.carousel_images.map((item) => ({ ...item })),
    thumbnail_images: content.thumbnail_images.map((item) => ({ ...item })),
    gallery_images: cloneGalleries(content.gallery_images),
    event_details: { ...content.event_details },
    socials: { ...content.socials },
    wedding_date: content.wedding_date,
  }
}

function cloneGalleries(value: Record<string, ImageItem[]>): Record<string, ImageItem[]> {
  return Object.fromEntries(
    Object.entries(value).map(([key, items]) => [key, items.map((item) => ({ ...item }))]),
  )
}

function cloneContent(content: WeddingSiteContent): WeddingSiteContent {
  return {
    content: { ...content.content },
    q_and_a: content.q_and_a.map((item) => ({ ...item })),
    hero_images: content.hero_images.map((item) => ({ ...item })),
    carousel_images: content.carousel_images.map((item) => ({ ...item })),
    thumbnail_images: content.thumbnail_images.map((item) => ({ ...item })),
    gallery_images: cloneGalleries(content.gallery_images),
    event_details: { ...content.event_details },
    socials: { ...content.socials },
    wedding_date: content.wedding_date,
    post_status: content.post_status,
    published_at: content.published_at ?? null,
  }
}

function cloneSite(row: WeddingSiteRow): WeddingSiteRow {
  return {
    ...row,
    content: cloneContent(row.content),
  }
}

function cloneDesign(row: UserDesignRow): UserDesignRow {
  return {
    ...row,
    content: { ...row.content },
    q_and_a: row.q_and_a.map((item) => ({ ...item })),
    hero_images: row.hero_images.map((item) => ({ ...item })),
    carousel_images: row.carousel_images.map((item) => ({ ...item })),
    thumbnail_images: row.thumbnail_images.map((item) => ({ ...item })),
    gallery_images: cloneGalleries(row.gallery_images),
    event_details: { ...row.event_details },
    socials: { ...row.socials },
  }
}

interface Database {
  wedding_sites: WeddingSiteRow[]
  user_designs: UserDesignRow[]
}

function emptyDb(): Database {
  const content = seedContent()
  return {
    wedding_sites: [
      {
        id: SEED_SITE_ID,
        slug: SEED_SLUG,
        user_id: SEED_USER_ID,
        project_id: SEED_PROJECT_ID,
        content,
      },
    ],
    user_designs: [seedUserDesign(content)],
  }
}

let db: Database = emptyDb()

export function resetSupabase(): void {
  db = emptyDb()
}

function ok<T>(data: T): FakeResult<T> {
  return { data, error: null }
}

function fail(message: string): FakeResult<never> {
  return { data: null, error: { message } }
}

function pickColumns<T extends Record<string, unknown>>(row: T, columns: string): Partial<T> {
  if (columns.trim() === '' || columns.trim() === '*') return { ...row }
  const keys = columns.split(',').map((part) => part.trim()).filter(Boolean)
  const picked: Partial<T> = {}
  for (const key of keys) {
    if (key in row) {
      (picked as Record<string, unknown>)[key] = row[key]
    }
  }
  return picked
}

function matches(row: Record<string, unknown>, filters: Array<[string, unknown]>): boolean {
  return filters.every(([column, value]) => row[column] === value)
}

function newId(prefix: string): string {
  return `${prefix}-${Math.random().toString(16).slice(2, 10)}-${Date.now().toString(16)}`
}

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
  return slug || `draft-${Date.now()}`
}

function validatePatchPath(path: unknown): FakeResult<string[]> {
  if (!Array.isArray(path) || path.length === 0 || path.some((part) => typeof part !== 'string')) {
    return fail('p_path must be a non-empty string array')
  }
  const parts = path as string[]
  if (parts.some((part) => PRIVILEGED_KEYS.has(part))) {
    return fail(`privileged key is not writable: ${parts.join('.')}`)
  }
  if (parts[0] === 'content' && parts.length === 2 && parts[1]) {
    return ok(parts)
  }
  if (parts.length === 1 && ALLOWED_TOP_LEVEL.has(parts[0])) {
    return ok(parts)
  }
  return fail(`unknown path: ${parts.join('.')}`)
}

function applyPath(content: WeddingSiteContent, path: string[], value: unknown): WeddingSiteContent {
  const next = cloneContent(content)
  if (path[0] === 'content' && path.length === 2) {
    next.content = { ...next.content, [path[1]]: value as string }
    return next
  }
  const key = path[0]
  if (key === 'q_and_a') next.q_and_a = value as QaItem[]
  else if (key === 'hero_images') next.hero_images = value as ImageItem[]
  else if (key === 'carousel_images') next.carousel_images = value as ImageItem[]
  else if (key === 'thumbnail_images') next.thumbnail_images = value as ImageItem[]
  else if (key === 'gallery_images') next.gallery_images = value as Record<string, ImageItem[]>
  else if (key === 'event_details') next.event_details = value as Record<string, unknown>
  else if (key === 'socials') next.socials = value as Record<string, unknown>
  else if (key === 'wedding_date') next.wedding_date = value as string | null
  return next
}

function applyLegacyDesignPath(row: UserDesignRow, path: string[], value: unknown): UserDesignRow {
  const next = cloneDesign(row)
  if (path[0] === 'content' && path.length === 2) {
    next.content = { ...next.content, [path[1]]: value as string }
    return next
  }
  const key = path[0]
  if (key === 'q_and_a') next.q_and_a = value as QaItem[]
  else if (key === 'hero_images') next.hero_images = value as ImageItem[]
  else if (key === 'carousel_images') next.carousel_images = value as ImageItem[]
  else if (key === 'thumbnail_images') next.thumbnail_images = value as ImageItem[]
  else if (key === 'gallery_images') next.gallery_images = value as Record<string, ImageItem[]>
  else if (key === 'event_details') next.event_details = value as Record<string, unknown>
  else if (key === 'socials') next.socials = value as Record<string, unknown>
  else if (key === 'wedding_date') next.wedding_date = value as string | null
  else if (key && key in next) {
    (next as unknown as Record<string, unknown>)[key] = value
  }
  return next
}

async function rpc(name: string, args: Record<string, unknown> = {}): Promise<FakeResult> {
  if (name === 'patch_site_content') {
    const siteId = String(args.p_site_id ?? '')
    const pathResult = validatePatchPath(args.p_path)
    if (pathResult.error || !pathResult.data) return pathResult
    const site = db.wedding_sites.find((row) => row.id === siteId)
    if (!site) return fail(`wedding_sites row not found: ${siteId}`)
    site.content = applyPath(site.content, pathResult.data, args.p_value)
    return ok(cloneContent(site.content))
  }

  if (name === 'patch_design_content') {
    const slug = String(args.p_slug ?? '')
    const path = Array.isArray(args.p_path) ? (args.p_path as string[]) : []
    const design = db.user_designs.find((row) => row.slug === slug)
    if (!design) return fail(`user_designs row not found: ${slug}`)
    const next = applyLegacyDesignPath(design, path, args.p_value)
    const index = db.user_designs.findIndex((row) => row.slug === slug)
    db.user_designs[index] = next
    return ok(cloneDesign(next))
  }

  if (name === 'create_wedding_draft') {
    const title = String(args.p_title ?? 'New wedding')
    let slug = slugify(String(args.p_slug ?? title))
    if (db.wedding_sites.some((row) => row.slug === slug)) {
      slug = `${slug}-${Date.now().toString(16)}`
    }
    const content = seedContent()
    content.content.heading = title
    content.wedding_date = null
    content.event_details = {}
    const site: WeddingSiteRow = {
      id: newId('site'),
      slug,
      user_id: SEED_USER_ID,
      project_id: newId('project'),
      content,
    }
    db.wedding_sites.push(site)
    db.user_designs.push(seedUserDesign(content))
    db.user_designs[db.user_designs.length - 1].slug = slug
    db.user_designs[db.user_designs.length - 1].content.heading = title
    const result: CreateWeddingDraftResult = {
      project_id: site.project_id,
      site_id: site.id,
      slug,
    }
    return ok(result)
  }

  return fail(`unknown rpc: ${name}`)
}

class FilterBuilder {
  constructor(
    private readonly table: keyof Database,
    private readonly columns: string,
    private readonly filters: Array<[string, unknown]> = [],
  ) {}

  eq(column: string, value: unknown): FilterBuilder {
    return new FilterBuilder(this.table, this.columns, [...this.filters, [column, value]])
  }

  async single<T = Record<string, unknown>>(): Promise<FakeResult<T>> {
    const rows = (db[this.table] as unknown as Record<string, unknown>[])
      .filter((row) => matches(row, this.filters))
    if (rows.length === 0) return fail(`no rows in ${this.table} matched the query`)
    if (rows.length > 1) return fail(`multiple rows in ${this.table} matched the query`)
    const row = rows[0]
    if (this.columns.trim() === '' || this.columns.trim() === '*') {
      if (this.table === 'wedding_sites') return ok(cloneSite(row as unknown as WeddingSiteRow) as T)
      if (this.table === 'user_designs') return ok(cloneDesign(row as unknown as UserDesignRow) as T)
    }
    return ok(structuredClone(pickColumns(row, this.columns)) as T)
  }
}

class TableQuery {
  constructor(private readonly table: keyof Database) {}

  select(columns = '*'): FilterBuilder {
    return new FilterBuilder(this.table, columns)
  }

  update(values: Record<string, unknown>) {
    return {
      eq: async (column: string, value: unknown): Promise<FakeResult> => {
        const rows = db[this.table] as unknown as Record<string, unknown>[]
        const matches = rows.filter((row) => row[column] === value)
        if (matches.length === 0) return fail(`no ${this.table} row matched ${column}=${String(value)}`)
        for (const row of matches) {
          Object.assign(row, structuredClone(values))
        }
        return ok(structuredClone(matches))
      },
    }
  }

  async upsert(values: Record<string, unknown> | Record<string, unknown>[]): Promise<FakeResult> {
    const items = Array.isArray(values) ? values : [values]
    const rows = db[this.table] as unknown as Record<string, unknown>[]
    const key = this.table === 'wedding_sites' ? 'id' : 'slug'
    const written: Record<string, unknown>[] = []
    for (const item of items) {
      const id = item[key]
      const existing = rows.find((row) => row[key] === id)
      if (existing) {
        Object.assign(existing, structuredClone(item))
        written.push(existing)
      }
      else {
        const next = structuredClone(item)
        rows.push(next)
        written.push(next)
      }
    }
    return ok(structuredClone(written))
  }
}

export interface FakeSupabaseClient {
  from: (table: string) => TableQuery
  rpc: (name: string, args?: Record<string, unknown>) => Promise<FakeResult>
}

export function getSupabase(): FakeSupabaseClient {
  return {
    from(table: string) {
      if (table !== 'wedding_sites' && table !== 'user_designs') {
        throw new Error(`unknown table: ${table}`)
      }
      return new TableQuery(table)
    },
    rpc,
  }
}
