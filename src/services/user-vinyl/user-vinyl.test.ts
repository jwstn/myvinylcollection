import { and, eq } from "drizzle-orm";
import { Effect, Layer } from "effect";
import { describe, expect } from "vitest";
import { user, userVinyl, vinyl } from "#/db/schema";
import { Database } from "#/services/database";
import { UserVinylLayer, UserVinylService } from "#/services/user-vinyl";
import { testEffect } from "#/test/effect";

const layer = Layer.mergeAll(UserVinylLayer.pipe(Layer.provide(Database.Live)), Database.Live);

describe("UserVinylService (live DB smoke)", () => {
  testEffect(layer)(
    "round-trips favorite status through setStatus/getStatus/getVinylsByStatus/removeStatus",
    Effect.gen(function* () {
      const db = yield* Database;
      const service = yield* UserVinylService;

      const userId = `smoke-user-${crypto.randomUUID()}`;
      const vinylId = `smoke-vinyl-${crypto.randomUUID()}`;

      const cleanup = Effect.gen(function* () {
        yield* Effect.tryPromise(() =>
          db.delete(userVinyl).where(and(eq(userVinyl.userId, userId), eq(userVinyl.vinylId, vinylId))),
        ).pipe(Effect.orDie);
        yield* Effect.tryPromise(() => db.delete(vinyl).where(eq(vinyl.id, vinylId))).pipe(Effect.orDie);
        yield* Effect.tryPromise(() => db.delete(user).where(eq(user.id, userId))).pipe(Effect.orDie);
      });

      const body = Effect.gen(function* () {
        yield* Effect.tryPromise(() =>
          db.insert(user).values({
            id: userId,
            name: "smoke test user",
            email: `${userId}@smoke.test`,
          }),
        );
        yield* Effect.tryPromise(() =>
          db.insert(vinyl).values({
            id: vinylId,
            title: "smoke test vinyl",
            artist: "smoke artist",
            label: "smoke label",
            releaseDate: 0,
            recordDate: 0,
          }),
        );

        yield* service.setStatus(userId, vinylId, "favorite");
        const status = yield* service.getStatus(userId, vinylId);
        expect(status).toBe("favorite");

        const favorites = yield* service.getVinylsByStatus(userId, "favorite");
        expect(favorites).toContain(vinylId);

        const wishlist = yield* service.getVinylsByStatus(userId, "wishlist");
        expect(wishlist).not.toContain(vinylId);

        yield* service.removeStatus(userId, vinylId);
        const after = yield* service.getStatus(userId, vinylId);
        expect(after).toBeNull();
      });

      yield* body.pipe(Effect.ensuring(cleanup));
    }),
  );
});
