import { Context, Data, Effect, Layer } from "effect"
import { type PostgresJsDatabase, drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import * as schema from "#/db/schema"

export class DatabaseError extends Data.TaggedError("DatabaseError")<{
  message: string
  cause: unknown
}> {}

export class Database extends Context.Service<
  Database,
  PostgresJsDatabase<typeof schema>
>()("myvinylcollection/services/database/Database") {
  static readonly Live = Layer.effect(
    Database,
    Effect.sync(() => {
      const client = postgres(process.env.DB_DATABASE_URL!, { prepare: false })
      return drizzle(client, { schema })
    })
  )
}
