import { betterAuth } from "better-auth"
import { tanstackStartCookies } from "better-auth/tanstack-start"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { db } from "#/services/database"
import * as schema from "#/db/schema.ts"

export const auth = betterAuth({
  baseURL: "http://localhost:3000",
  emailAndPassword: {
    enabled: true,
  },
  database: drizzleAdapter(db, {
    provider: "pg",
    transaction: true,
    schema: { ...schema },
  }),
  plugins: [tanstackStartCookies()],
  rateLimit: {
    window: 10, // time window in seconds
    max: 100, // max requests in the window
  },
})
