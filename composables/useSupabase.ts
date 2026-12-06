import { getSupabase, type FakeSupabaseClient } from '../lib/fakeSupabase'

/** Returns the in-memory Supabase stand-in used throughout this starter. */
export function useSupabase(): FakeSupabaseClient {
  return getSupabase()
}
