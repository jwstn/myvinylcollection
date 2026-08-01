import { relations } from "drizzle-orm";
import { bigint, boolean, index, jsonb, pgTable, primaryKey, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { VINYL_STATUSES } from "#/db/vinyl-status";

export const user = pgTable(
  "user",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    emailVerified: boolean("email_verified").default(false).notNull(),
    image: text("image"),
    role: text("role", { enum: ["user", "admin"] })
      .default("user")
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("user_name_trgm_idx").using("gin", table.name.op("gin_trgm_ops"))],
);

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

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
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  comments: many(comment),
  userVinyl: many(userVinyl),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const vinyl = pgTable(
  "vinyl",
  {
    id: text("id").primaryKey(),
    title: text("title"),
    name: text("name"),
    artist: text("artist"),
    label: text("label"),
    tracklist: jsonb("tracklist").$type<Array<{ title: string }>>().default([]),
    description: text("description"),
    releaseDate: bigint("release_date", { mode: "number" }).notNull(),
    recordDate: bigint("record_date", { mode: "number" }).notNull(),
  },
  (table) => ({
    artistTitleUnique: unique().on(table.artist, table.title),
    nameSearchIdx: index("vinyl_name_trgm_idx").using("gin", table.name.op("gin_trgm_ops")),
    artistSearchIdx: index("vinyl_artist_trgm_idx").using("gin", table.artist.op("gin_trgm_ops")),
    labelSearchIdx: index("vinyl_label_trgm_idx").using("gin", table.label.op("gin_trgm_ops")),
  }),
);

export const genre = pgTable(
  "genre",
  {
    title: text("title").primaryKey(),
    value: text("value").notNull().unique(),
  },
  (table) => ({
    titleSearchIdx: index("genre_title_trgm_idx").using("gin", table.title.op("gin_trgm_ops")),
  }),
);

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
  }),
);

export const vinylRelations = relations(vinyl, ({ many }) => ({
  vinylGenre: many(vinylGenre),
  comments: many(comment),
  userVinyl: many(userVinyl),
}));

export const genreRelations = relations(genre, ({ many }) => ({
  vinylGenre: many(vinylGenre),
}));

export const vinylGenreRelations = relations(vinylGenre, ({ one }) => ({
  vinyl: one(vinyl, {
    fields: [vinylGenre.vinylId],
    references: [vinyl.id],
  }),
  genre: one(genre, {
    fields: [vinylGenre.genreId],
    references: [genre.title],
  }),
}));

export const comment = pgTable("comment", {
  id: uuid("id").defaultRandom().primaryKey(),
  text: text("text").notNull(),
  vinylId: text("vinyl_id")
    .notNull()
    .references(() => vinyl.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
  deletedAt: timestamp("deleted_at"),
});

export const commentRelations = relations(comment, ({ one }) => ({
  vinyl: one(vinyl, {
    fields: [comment.vinylId],
    references: [vinyl.id],
  }),
  user: one(user, {
    fields: [comment.userId],
    references: [user.id],
  }),
}));

export const userVinyl = pgTable(
  "user_vinyl",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    vinylId: text("vinyl_id")
      .notNull()
      .references(() => vinyl.id, { onDelete: "cascade" }),
    status: text("status", {
      enum: VINYL_STATUSES,
    }),
    favorite: boolean("favorite").notNull().default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.userId, table.vinylId] }),
  }),
);

export const userVinylRelations = relations(userVinyl, ({ one }) => ({
  user: one(user, {
    fields: [userVinyl.userId],
    references: [user.id],
  }),
  vinyl: one(vinyl, {
    fields: [userVinyl.vinylId],
    references: [vinyl.id],
  }),
}));
