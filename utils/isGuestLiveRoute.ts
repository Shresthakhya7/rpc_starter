/**
 * True for the public guest site (`/w/{wedding-link}`).
 * Catalog preview (`designs-slug`) is handled separately so it can skip
 * the owner gallery fetch without being treated as the live guest route.
 */
export function isGuestLiveRoute(name: unknown): boolean {
  if (name == null) return false
  const routeName = String(name)
  return routeName === 'w-weddingLink' || routeName.startsWith('w-')
}
