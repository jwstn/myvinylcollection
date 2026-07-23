import { Schema } from "effect";

export const UserId = Schema.String.pipe(Schema.brand("UserId"));
export type UserId = typeof UserId.Type;

export const VinylId = Schema.String.pipe(Schema.brand("VinylId"));
export type VinylId = typeof VinylId.Type;

export const VinylTitle = Schema.String.pipe(Schema.brand("VinylTitle"));
export type VinylTitle = typeof VinylTitle.Type;

export const GenreId = Schema.String.pipe(Schema.brand("GenreId"));
export type GenreId = typeof GenreId.Type;

export const CommentId = Schema.String.pipe(Schema.brand("CommentId"));
export type CommentId = typeof CommentId.Type;
