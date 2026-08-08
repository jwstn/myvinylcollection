import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { Effect, Exit, Fiber, Layer } from "effect";
import { TestClock } from "effect/testing";
import { describe, expect } from "vitest";
import type * as schema from "#/db/schema";
import { Database } from "#/services/database";
import { UserService } from "#/services/user";
import { testEffect } from "#/test/effect";
import { fakeDb, transientError } from "#/test/fake-db";

function serviceLayer(db: PostgresJsDatabase<typeof schema>): Layer.Layer<UserService> {
  return Layer.merge(UserService.Live.pipe(Layer.provide(Layer.succeed(Database, db))), TestClock.layer());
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

describe("UserService retry behavior", () => {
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
            return [{ id: "u1", name: "Alice" }];
          },
        }).db,
      );
    })(),
  )(
    "retries getUser after a transient failure",
    Effect.gen(function* () {
      const service = yield* UserService;
      const fiber = yield* service.getUser("Alice").pipe(Effect.forkDetach);
      const result = yield* advanceUntilDone(fiber);
      expect(result).toEqual([{ id: "u1", name: "Alice" }]);
    }),
  );

  const write = fakeDb({ select: () => [] });
  testEffect(serviceLayer(write.db))(
    "does not retry updateUser even on a transient database failure",
    Effect.gen(function* () {
      const service = yield* UserService;
      const exit = yield* service.updateUser("u1", "Alice", "alice@test.com", "img").pipe(Effect.exit);
      expect(Exit.isFailure(exit)).toBe(true);
      expect(write.writeCalls()).toBe(1);
    }),
  );
});
