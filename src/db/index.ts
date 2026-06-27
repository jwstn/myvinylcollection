import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import * as schema from "./schema.ts"

const client = postgres(process.env.DB_DATABASE_URL!, { prepare: false })
export const db = drizzle(client, { schema })
