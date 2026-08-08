import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { Effect, Exit, Fiber, Layer } from "effect";
import { TestClock } from "effect/testing";
import { describe, expect } from "vitest";
import type * as schema from "#/db/schema";
import type { Vinyl, VinylWithGenre } from "#/db/types";
import { Database } from "#/services/database";
import { type RepositoryError, VinylRepo, VinylRepoLayer } from "#/services/vinyl/repository";
import { testEffect } from "#/test/effect";
import { fakeDb, transientError } from "#/test/fake-db";

function vinylFixture(overrides: Partial<Vinyl> = {}): Vinyl {
  return {
    id: "1",
    title: "Abbey Road",
    name: null,
    artist: "The Beatles",
    label: "Apple",
    description: "Desc",
    releaseDate: 0,
    recordDate: 0,
    tracklist: [],
    ...overrides,
  };
}

function repoLayer(db: PostgresJsDatabase<typeof schema>): Layer.Layer<VinylRepo> {
  return Layer.merge(VinylRepoLayer.pipe(Layer.provide(Layer.succeed(Database, db))), TestClock.layer());
}

function advanceUntilDone<A>(fiber: Fiber.Fiber<A, RepositoryError>): Effect.Effect<A, RepositoryError> {
  return Effect.gen(function* () {
    for (let i = 0; i < 50; i++) {
      yield* TestClock.adjust("250 millis");
      yield* Effect.yieldNow;
    }
    return yield* Fiber.join(fiber);
  });
}

describe("VinylRepository retry behavior", () => {
  testEffect(
    (() => {
      let failures = 2;
      return repoLayer(
        fakeDb({
          select: () => {
            if (failures > 0) {
              failures -= 1;
              return transientError();
            }
            return [vinylFixture()];
          },
        }).db,
      );
    })(),
  )(
    "retries findAll after transient failures and succeeds once the database recovers",
    Effect.gen(function* () {
      const repo = yield* VinylRepo;
      const fiber = yield* repo.findAll().pipe(Effect.forkDetach);
      const result = yield* advanceUntilDone(fiber);
      expect(result).toEqual([vinylFixture()]);
    }),
  );

  testEffect(
    (() => {
      let failures = 1;
      return repoLayer(
        fakeDb({
          select: () => {
            if (failures > 0) {
              failures -= 1;
              return transientError();
            }
            return [{ vinyl: vinylFixture(), genre: null }] satisfies VinylWithGenre[];
          },
        }).db,
      );
    })(),
  )(
    "retries findByTitle after a transient failure",
    Effect.gen(function* () {
      const repo = yield* VinylRepo;
      const fiber = yield* repo.findByTitle("Abbey Road").pipe(Effect.forkDetach);
      const result = yield* advanceUntilDone(fiber);
      expect(result).toHaveLength(1);
    }),
  );

  const permanent = fakeDb({
    select: () => transientError("duplicate key value violates unique constraint", null),
  });
  testEffect(repoLayer(permanent.db))(
    "fails immediately on a permanent failure without retrying",
    Effect.gen(function* () {
      const repo = yield* VinylRepo;
      const exit = yield* repo.findAll().pipe(Effect.exit);
      expect(Exit.isFailure(exit)).toBe(true);
      expect(permanent.selectCalls()).toBe(1);
    }),
  );

  const create = fakeDb({ select: () => [] });
  testEffect(repoLayer(create.db))(
    "does not retry create even on a transient database failure",
    Effect.gen(function* () {
      const repo = yield* VinylRepo;
      const exit = yield* repo
        .create(
          {
            id: "1",
            title: "Abbey Road",
            name: null,
            artist: "The Beatles",
            label: "Apple",
            description: "Desc",
            releaseDate: 0,
            recordDate: 0,
            tracklist: [],
          },
          [],
        )
        .pipe(Effect.exit);
      expect(Exit.isFailure(exit)).toBe(true);
      expect(create.writeCalls()).toBe(1);
    }),
  );
});
