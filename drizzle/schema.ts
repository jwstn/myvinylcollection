import { pgTable, index, text, integer, unique, foreignKey, jsonb, primaryKey } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const verification = pgTable("verification", {
	id: text().primaryKey().notNull(),
	identifier: text().notNull(),
	value: text().notNull(),
	expiresAt: integer("expires_at").notNull(),
	createdAt: integer("created_at").default(sql`(floor((EXTRACT(epoch FROM now()) * (1000)`).notNull(),
	updatedAt: integer("updated_at").default(sql`(floor((EXTRACT(epoch FROM now()) * (1000)`).notNull(),
}, (table) => [
	index("verification_identifier_idx").using("btree", table.identifier.asc().nullsLast().op("text_ops")),
]);

export const user = pgTable("user", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	email: text().notNull(),
	emailVerified: integer("email_verified").default(0).notNull(),
	image: text(),
	createdAt: integer("created_at").default(sql`(floor((EXTRACT(epoch FROM now()) * (1000)`).notNull(),
	updatedAt: integer("updated_at").default(sql`(floor((EXTRACT(epoch FROM now()) * (1000)`).notNull(),
}, (table) => [
	unique("user_email_unique").on(table.email),
]);

export const account = pgTable("account", {
	id: text().primaryKey().notNull(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id").notNull(),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: integer("access_token_expires_at"),
	refreshTokenExpiresAt: integer("refresh_token_expires_at"),
	scope: text(),
	password: text(),
	createdAt: integer("created_at").default(sql`(floor((EXTRACT(epoch FROM now()) * (1000)`).notNull(),
	updatedAt: integer("updated_at").default(sql`(floor((EXTRACT(epoch FROM now()) * (1000)`).notNull(),
}, (table) => [
	index("account_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "account_user_id_user_id_fk"
		}).onDelete("cascade"),
]);

export const session = pgTable("session", {
	id: text().primaryKey().notNull(),
	expiresAt: integer("expires_at").notNull(),
	token: text().notNull(),
	createdAt: integer("created_at").default(sql`(floor((EXTRACT(epoch FROM now()) * (1000)`).notNull(),
	updatedAt: integer("updated_at").default(sql`(floor((EXTRACT(epoch FROM now()) * (1000)`).notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: text("user_id").notNull(),
}, (table) => [
	index("session_userId_idx").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "session_user_id_user_id_fk"
		}).onDelete("cascade"),
	unique("session_token_unique").on(table.token),
]);

export const vinyl = pgTable("vinyl", {
	id: text().primaryKey().notNull(),
	title: text(),
	artist: text(),
	label: text(),
	tracklist: jsonb().default([]),
	description: text(),
	releaseDate: integer("release_date").default(0).notNull(),
	recordDate: integer("record_date").default(0).notNull(),
});

export const genre = pgTable("genre", {
	title: text().primaryKey().notNull(),
	value: text().notNull(),
}, (table) => [
	unique("genre_value_unique").on(table.value),
]);

export const vinylGenre = pgTable("vinyl_genre", {
	vinylId: text("vinyl_id").notNull(),
	genreId: text("genre_id").notNull(),
}, (table) => [
	foreignKey({
			columns: [table.genreId],
			foreignColumns: [genre.title],
			name: "vinyl_genre_genre_id_genre_title_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.vinylId],
			foreignColumns: [vinyl.id],
			name: "vinyl_genre_vinyl_id_vinyl_id_fk"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.vinylId, table.genreId], name: "vinyl_genre_vinyl_id_genre_id_pk"}),
]);
