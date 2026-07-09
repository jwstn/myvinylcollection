import { Context, Data, Effect, Layer } from "effect"
import { createClient } from "@supabase/supabase-js"
import type { SupabaseClient } from "@supabase/supabase-js"

export class SupabaseError extends Data.TaggedError("SupabaseError")<{
  message: string
  cause: unknown
}> {}

export class Supabase extends Context.Service<Supabase, SupabaseClient>()(
  "myvinylcollection/services/supabase/Supabase"
) {
  static readonly Live = Layer.effect(
    Supabase,
    Effect.sync(() => {
      const supabaseUrl = process.env.SUPABASE_URL
      const supabaseKey = process.env.SUPABASE_ANON_KEY

      if (!supabaseUrl || !supabaseKey) {
        throw new SupabaseError({
          message: "SUPABASE_URL and SUPABASE_ANON_KEY must be set",
          cause: null,
        })
      }

      return createClient(supabaseUrl, supabaseKey)
    })
  )
}
