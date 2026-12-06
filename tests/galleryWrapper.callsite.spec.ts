import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

describe('GalleryWrapper call site', () => {
  it('keeps the owner-only fetchGalleries call site', () => {
    const src = readFileSync(resolve(root, 'components/Shared/GalleryWrapper.vue'), 'utf8')
    expect(src).toMatch(
      /if\s*\(\s*!isGuestLiveRoute\(\s*route\.name\s*\)\s*\)\s*\{\s*fetchGalleries\(\);\s*\}/,
    )
  })
})
