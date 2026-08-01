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
    "round-trips a status and an independent favorite on the same row",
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

        // A row can carry a status and a favorite at the same time.
        yield* service.setStatus(userId, vinylId, "wishlist");
        yield* service.setFavorite(userId, vinylId, true);

        const status = yield* service.getStatus(userId, vinylId);
        expect(status).toBe("wishlist");
        const favorite = yield* service.getFavorite(userId, vinylId);
        expect(favorite).toBe(true);

        const wishlist = yield* service.getVinylsByStatus(userId, "wishlist");
        expect(wishlist).toContain(vinylId);
        const collected = yield* service.getVinylsByStatus(userId, "collected");
        expect(collected).not.toContain(vinylId);
        const favorites = yield* service.getFavoriteVinyls(userId);
        expect(favorites).toContain(vinylId);

        // Removing the status keeps the row because the favorite is set.
        yield* service.removeStatus(userId, vinylId);
        const statusAfter = yield* service.getStatus(userId, vinylId);
        expect(statusAfter).toBeNull();
        const favoriteAfter = yield* service.getFavorite(userId, vinylId);
        expect(favoriteAfter).toBe(true);

        // Clearing the favorite leaves no status, so the row is removed.
        yield* service.setFavorite(userId, vinylId, false);
        const favoriteGone = yield* service.getFavorite(userId, vinylId);
        expect(favoriteGone).toBe(false);
        const favoritesAfter = yield* service.getFavoriteVinyls(userId);
        expect(favoritesAfter).not.toContain(vinylId);
      });

      yield* body.pipe(Effect.ensuring(cleanup));
    }),
  );

  testEffect(layer)(
    "batch-get vinyl states for a list of vinyls",
    Effect.gen(function* () {
      const db = yield* Database;
      const service = yield* UserVinylService;

      const userId = `smoke-user-${crypto.randomUUID()}`;
      const vinylIdA = `smoke-vinyl-${crypto.randomUUID()}`;
      const vinylIdB = `smoke-vinyl-${crypto.randomUUID()}`;

      const cleanup = Effect.gen(function* () {
        yield* Effect.tryPromise(() =>
          db.delete(userVinyl).where(and(eq(userVinyl.userId, userId), eq(userVinyl.vinylId, vinylIdA))),
        ).pipe(Effect.orDie);
        yield* Effect.tryPromise(() =>
          db.delete(userVinyl).where(and(eq(userVinyl.userId, userId), eq(userVinyl.vinylId, vinylIdB))),
        ).pipe(Effect.orDie);
        yield* Effect.tryPromise(() => db.delete(vinyl).where(eq(vinyl.id, vinylIdA))).pipe(Effect.orDie);
        yield* Effect.tryPromise(() => db.delete(vinyl).where(eq(vinyl.id, vinylIdB))).pipe(Effect.orDie);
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
            id: vinylIdA,
            title: "smoke test vinyl A",
            artist: "smoke artist",
            label: "smoke label",
            releaseDate: 0,
            recordDate: 0,
          }),
        );
        yield* Effect.tryPromise(() =>
          db.insert(vinyl).values({
            id: vinylIdB,
            title: "smoke test vinyl B",
            artist: "smoke artist",
            label: "smoke label",
            releaseDate: 0,
            recordDate: 0,
          }),
        );

        yield* service.setStatus(userId, vinylIdA, "wishlist");
        yield* service.setFavorite(userId, vinylIdA, true);
        yield* service.setStatus(userId, vinylIdB, "collected");

        const states = yield* service.getVinylStates(userId, [vinylIdA, vinylIdB, "missing-vinyl"]);

        const stateA = states.find((s) => s.vinylId === vinylIdA);
        expect(stateA).toMatchObject({ vinylId: vinylIdA, status: "wishlist", favorite: true });
        const stateB = states.find((s) => s.vinylId === vinylIdB);
        expect(stateB).toMatchObject({ vinylId: vinylIdB, status: "collected", favorite: false });
        expect(states.some((s) => s.vinylId === "missing-vinyl")).toBe(false);
      });

      yield* body.pipe(Effect.ensuring(cleanup));
    }),
  );
});
