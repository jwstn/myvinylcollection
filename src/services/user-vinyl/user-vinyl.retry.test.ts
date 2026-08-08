import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { Effect, Exit, Fiber, Layer } from "effect";
import { TestClock } from "effect/testing";
import { describe, expect } from "vitest";
import type * as schema from "#/db/schema";
import { Database } from "#/services/database";
import { UserVinylLayer, UserVinylService } from "#/services/user-vinyl";
import { testEffect } from "#/test/effect";
import { fakeDb, transientError } from "#/test/fake-db";

function serviceLayer(db: PostgresJsDatabase<typeof schema>): Layer.Layer<UserVinylService> {
  return Layer.merge(UserVinylLayer.pipe(Layer.provide(Layer.succeed(Database, db))), TestClock.layer());
}

function advanceUntilDone<A>(fiber: Fiber.Fiber<A, unknown>): Effect.Effect<A, unknown> {
  return Effect.gen(function* () {
    for (let i = 0; i < 50; i++) {
      yield* TestClock.adjust("250 millis");
      yield* Effect.yieldNow;
    }
    return yield* Fiber.join(fiber);
  });
}

describe("UserVinylService retry behavior", () => {
  testEffect(
    (() => {
      let failures = 2;
      return serviceLayer(
        fakeDb({
          select: () => {
            if (failures > 0) {
              failures -= 1;
              return transientError();
            }
            return [{ status: "wishlist" }];
          },
        }).db,
      );
    })(),
  )(
    "retries getStatus after transient failures and succeeds once the database recovers",
    Effect.gen(function* () {
      const service = yield* UserVinylService;
      const fiber = yield* service.getStatus("u1", "v1").pipe(Effect.forkDetach);
      const result = yield* advanceUntilDone(fiber);
      expect(result).toBe("wishlist");
    }),
  );

  testEffect(
    (() => {
      let failures = 1;
      return serviceLayer(
        fakeDb({
          select: () => {
            if (failures > 0) {
              failures -= 1;
              return transientError();
            }
            return [{ vinylId: "v1" }, { vinylId: "v2" }];
          },
        }).db,
      );
    })(),
  )(
    "retries getVinylsByStatus after a transient failure",
    Effect.gen(function* () {
      const service = yield* UserVinylService;
      const fiber = yield* service.getVinylsByStatus("u1", "wishlist").pipe(Effect.forkDetach);
      const result = yield* advanceUntilDone(fiber);
      expect(result).toEqual(["v1", "v2"]);
    }),
  );

  const permanent = fakeDb({
    select: () => transientError("duplicate key value violates unique constraint", null),
  });
  testEffect(serviceLayer(permanent.db))(
    "fails immediately on a permanent read failure without retrying",
    Effect.gen(function* () {
      const service = yield* UserVinylService;
      const exit = yield* service.getStatus("u1", "v1").pipe(Effect.exit);
      expect(Exit.isFailure(exit)).toBe(true);
      expect(permanent.selectCalls()).toBe(1);
    }),
  );

  const write = fakeDb({ select: () => [] });
  testEffect(serviceLayer(write.db))(
    "does not retry setStatus even on a transient database failure",
    Effect.gen(function* () {
      const service = yield* UserVinylService;
      const exit = yield* service.setStatus("u1", "v1", "wishlist").pipe(Effect.exit);
      expect(Exit.isFailure(exit)).toBe(true);
      expect(write.writeCalls()).toBe(1);
    }),
  );
});
