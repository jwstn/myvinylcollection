import { relations, sql } from "drizzle-orm"
import {
  pgTable,
  text,
  integer,
  bigint,
  jsonb,
  index,
  primaryKey,
} from "drizzle-orm/pg-core"

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified").default(0).notNull(),
  image: text("image"),
  createdAt: bigint("created_at", { mode: "number" })
    .default(sql`(floor(extract(epoch from now()) * 1000))::bigint`)
    .notNull(),
  updatedAt: bigint("updated_at", { mode: "number" })
    .default(sql`(floor(extract(epoch from now()) * 1000))::bigint`)
    .$onUpdate(() => sql`(floor(extract(epoch from now()) * 1000))::bigint`)
    .notNull(),
})

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: bigint("expires_at", { mode: "number" }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: bigint("created_at", { mode: "number" })
      .default(sql`(floor(extract(epoch from now()) * 1000))::bigint`)
      .notNull(),
    updatedAt: bigint("updated_at", { mode: "number" })
      .default(sql`(floor(extract(epoch from now()) * 1000))::bigint`)
      .$onUpdate(() => sql`(floor(extract(epoch from now()) * 1000))::bigint`)
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)]
)

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: bigint("access_token_expires_at", { mode: "number" }),
    refreshTokenExpiresAt: bigint("refresh_token_expires_at", {
      mode: "number",
    }),
    scope: text("scope"),
    password: text("password"),
    createdAt: bigint("created_at", { mode: "number" })
      .default(sql`(floor(extract(epoch from now()) * 1000))::bigint`)
      .notNull(),
    updatedAt: bigint("updated_at", { mode: "number" })
      .default(sql`(floor(extract(epoch from now()) * 1000))::bigint`)
      .$onUpdate(() => sql`(floor(extract(epoch from now()) * 1000))::bigint`)
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)]
)

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: bigint("expires_at", { mode: "number" }).notNull(),
    createdAt: bigint("created_at", { mode: "number" })
      .default(sql`(floor(extract(epoch from now()) * 1000))::bigint`)
      .notNull(),
    updatedAt: bigint("updated_at", { mode: "number" })
      .default(sql`(floor(extract(epoch from now()) * 1000))::bigint`)
      .$onUpdate(() => sql`(floor(extract(epoch from now()) * 1000))::bigint`)
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)]
)

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}))

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}))

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}))

export const vinyl = pgTable("vinyl", {
  id: text("id").primaryKey(),
  title: text("title"),
  artist: text("artist"),
  label: text("label"),
  tracklist: jsonb("tracklist").$type<Array<{ title: string }>>().default([]),
  description: text("description"),
  releaseDate: bigint("release_date", { mode: "number" }).notNull(),
  recordDate: bigint("record_date", { mode: "number" }).notNull(),
})

export const genre = pgTable("genre", {
  title: text("title").primaryKey(),
  value: text("value").notNull().unique(),
})

export const vinylGenre = pgTable(
  "vinyl_genre",
  {
    vinylId: text("vinyl_id")
      .notNull()
      .references(() => vinyl.id, { onDelete: "cascade" }),
    genreId: text("genre_id")
      .notNull()
      .references(() => genre.title, { onDelete: "cascade" }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.vinylId, table.genreId] }),
  })
)

export const vinylRelations = relations(vinyl, ({ many }) => ({
  vinylGenre: many(vinylGenre),
}))

export const genreRelations = relations(genre, ({ many }) => ({
  vinylGenre: many(vinylGenre),
}))

export const vinylGenreRelations = relations(vinylGenre, ({ one }) => ({
  vinyl: one(vinyl, {
    fields: [vinylGenre.vinylId],
    references: [vinyl.id],
  }),
  genre: one(genre, {
    fields: [vinylGenre.genreId],
    references: [genre.title],
  }),
}))
