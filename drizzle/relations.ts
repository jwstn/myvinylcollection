import { relations } from "drizzle-orm/relations";
import { user, account, session, genre, vinylGenre, vinyl } from "./schema";

export const accountRelations = relations(account, ({one}) => ({
	user: one(user, {
		fields: [account.userId],
		references: [user.id]
	}),
}));

export const userRelations = relations(user, ({many}) => ({
	accounts: many(account),
	sessions: many(session),
}));

export const sessionRelations = relations(session, ({one}) => ({
	user: one(user, {
		fields: [session.userId],
		references: [user.id]
	}),
}));

export const vinylGenreRelations = relations(vinylGenre, ({one}) => ({
	genre: one(genre, {
		fields: [vinylGenre.genreId],
		references: [genre.title]
	}),
	vinyl: one(vinyl, {
		fields: [vinylGenre.vinylId],
		references: [vinyl.id]
	}),
}));

export const genreRelations = relations(genre, ({many}) => ({
	vinylGenres: many(vinylGenre),
}));

export const vinylRelations = relations(vinyl, ({many}) => ({
	vinylGenres: many(vinylGenre),
}));