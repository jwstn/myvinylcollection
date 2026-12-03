import type { InferInsertModel, InferSelectModel } from "drizzle-orm";
import type { comment, genre, user, vinyl, vinylGenre } from "#/db/schema";

export type Vinyl = InferSelectModel<typeof vinyl>;
export type NewVinyl = InferInsertModel<typeof vinyl>;

export type VinylGenre = InferSelectModel<typeof vinylGenre>;

export type Genre = InferSelectModel<typeof genre>;
export type NewGenre = InferInsertModel<typeof genre>;

export type User = InferSelectModel<typeof user>;
export type NewUser = InferInsertModel<typeof user>;

export type VinylComment = InferSelectModel<typeof comment>;
export type NewVinylComment = InferInsertModel<typeof comment>;

export type VinylWithGenre = {
  vinyl: Vinyl;
  genre: Genre | null;
};

export type VinylWithComment = {
  vinyl: Vinyl;
  comment: VinylComment;
  user: User;
};

export type VinylSearchResult = {
  id: string;
  title: string | null;
  name: string | null;
  artist: string | null;
};

export type UserSearchResult = {
  id: string;
  name: string;
  image: string | null;
};

export const VINYL_STATUSES = ["not-set", "collected", "wishlist", "ordered"] as const;

export type VinylStatus = (typeof VINYL_STATUSES)[number];

export const STATUS_LABELS: Record<VinylStatus, string> = {
  "not-set": "Not Set",
  collected: "Collected",
  wishlist: "Wishlist",
  ordered: "Ordered",
};

export function isVinylStatus(value: string): value is VinylStatus {
  return (VINYL_STATUSES as readonly string[]).includes(value);
}

export type UserVinylCountByStatus = {
  count: number;
  status: VinylStatus;
}[];
