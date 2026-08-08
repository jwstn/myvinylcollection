import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { Effect, Exit, Fiber, Layer } from "effect";
import { TestClock } from "effect/testing";
import { describe, expect } from "vitest";
import type * as schema from "#/db/schema";
import { Database } from "#/services/database";
import { GenreService } from "#/services/genre";
import { testEffect } from "#/test/effect";
import { fakeDb, transientError } from "#/test/fake-db";

function serviceLayer(db: PostgresJsDatabase<typeof schema>): Layer.Layer<GenreService> {
  return Layer.merge(GenreService.Live.pipe(Layer.provide(Layer.succeed(Database, db))), TestClock.layer());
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

describe("GenreService retry behavior", () => {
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
            return [{ title: "Rock", value: "Rock" }];
          },
        }).db,
      );
    })(),
  )(
    "retries getGenres after transient failures and succeeds once the database recovers",
    Effect.gen(function* () {
      const service = yield* GenreService;
      const fiber = yield* service.getGenres().pipe(Effect.forkDetach);
      const result = yield* advanceUntilDone(fiber);
      expect(result).toEqual([{ title: "Rock", value: "Rock" }]);
    }),
  );

  const permanent = fakeDb({ select: () => transientError("duplicate key value violates unique constraint", null) });
  testEffect(serviceLayer(permanent.db))(
    "fails immediately on a permanent read failure without retrying",
    Effect.gen(function* () {
      const service = yield* GenreService;
      const exit = yield* service.getGenre("Rock").pipe(Effect.exit);
      expect(Exit.isFailure(exit)).toBe(true);
      expect(permanent.selectCalls()).toBe(1);
    }),
  );

  const write = fakeDb({ select: () => [] });
  testEffect(serviceLayer(write.db))(
    "does not retry createGenre even on a transient database failure",
    Effect.gen(function* () {
      const service = yield* GenreService;
      const exit = yield* service.createGenre("Rock", "Rock").pipe(Effect.exit);
      expect(Exit.isFailure(exit)).toBe(true);
      expect(write.writeCalls()).toBe(1);
    }),
  );
});
