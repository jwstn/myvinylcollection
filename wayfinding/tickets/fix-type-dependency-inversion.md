## Question

How should the inverted dependency between services and queries/types be fixed?

Current state: services import return types from `src/queries/*/types.ts`:
- `src/services/genre/index.ts:7` — `import type { Genre } from "#/queries/genre/types"`
- `src/services/user/index.ts:5` — `import type { User } from "#/queries/user/types"`
- `src/services/vinyl/index.ts:6-10` — imports Vinyl, VinylWithComment, VinylWithGenre from queries/vinyl/types

These types are just `InferSelectModel<typeof table>` wrappers. The service layer depends on the query layer — inverted.

Decision: where should these types live? Options:
- `src/db/types.ts` — alongside the schema
- Inline in each service file
- A shared `src/domain/types.ts`
