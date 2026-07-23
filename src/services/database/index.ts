import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { Context, Layer } from "effect";
import postgres from "postgres";
import * as schema from "#/db/schema";

const DATABASE_URL = process.env.DB_DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error("Missing DB_DATABASE_URL environment variable");
}

const client = postgres(DATABASE_URL, { prepare: false });
export const db = drizzle(client, { schema });

export class Database extends Context.Service<
  Database,
  PostgresJsDatabase<typeof schema>
>()("myvinylcollection/services/database/Database") {
  static readonly Live = Layer.succeed(Database, db);
}
