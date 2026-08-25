export const queryKeys = {
  vinyl: {
    one: (title: string) => ["vinyl", title] as const,
    list: () => ["vinyls"] as const,
    byGenre: (genreTitle: string) => ["vinylBasedOnGenre", genreTitle] as const,
  },
  comment: {
    forVinyl: (title: string) => ["commentsForVinyl", title] as const,
  },
  genre: {
    one: (title: string) => ["genre", title] as const,
    list: () => ["genres"] as const,
  },
  user: {
    one: (username: string) => ["user", username] as const,
    all: () => ["users"] as const,
  },
  userVinyl: {
    status: (userId: string) => ["userVinyl", "status", userId] as const,
    setStatus: (vinylId: string) => ["userVinyl", "setStatus", vinylId] as const,
    removeStatus: (vinylId: string) => ["userVinyl", "removeStatus", vinylId] as const,
    byStatus: (userId: string, status: string) => ["userVinyl", "byStatus", userId, status] as const,
    favorite: (vinylId: string) => ["userVinyl", "favorite", vinylId] as const,
    setFavorite: (vinylId: string) => ["userVinyl", "setFavorite", vinylId] as const,
    favorites: (userId: string) => ["userVinyl", "favorites", userId] as const,
    collectionByStatus: (userId: string, status: "collected" | "wishlist" | "ordered") =>
      ["userVinyl", "collectionByStatus", userId, status] as const,
    countByStatus: (userId: string, status: "collected" | "wishlist" | "ordered") =>
      ["userVinyl", "countByStatus", userId, status] as const,
    states: (vinylIds: string[]) => ["userVinyl", "states", vinylIds] as const,
  },
  session: {
    current: () => ["session"] as const,
  },
} as const;
