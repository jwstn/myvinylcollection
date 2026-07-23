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
  },
  session: {
    current: () => ["session"] as const,
  },
} as const;
