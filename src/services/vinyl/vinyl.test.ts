import { Effect, Layer } from "effect";
import { describe, expect, vi } from "vitest";
import type { Genre, User, Vinyl, VinylComment } from "#/db/types";
import { VinylLayer, VinylService } from "#/services/vinyl";
import { RepositoryError, VinylRepo as VinylRepository } from "#/services/vinyl/repository";
import { testEffect } from "#/test/effect";

function fakeRepository(
  overrides: Partial<{
    findAll: (typeof VinylRepository.Service)["findAll"];
    findByTitle: (typeof VinylRepository.Service)["findByTitle"];
    findByGenre: (typeof VinylRepository.Service)["findByGenre"];
    findWithComments: (typeof VinylRepository.Service)["findWithComments"];
    create: (typeof VinylRepository.Service)["create"];
    searchVinyls: (typeof VinylRepository.Service)["searchVinyls"];
  }> = {},
): Layer.Layer<VinylRepository> {
  return Layer.succeed(VinylRepository, {
    findAll: overrides.findAll ?? (() => Effect.die("findAll not stubbed")),
    findByTitle: overrides.findByTitle ?? (() => Effect.die("findByTitle not stubbed")),
    findByGenre: overrides.findByGenre ?? (() => Effect.die("findByGenre not stubbed")),
    findWithComments: overrides.findWithComments ?? (() => Effect.die("findWithComments not stubbed")),
    create: overrides.create ?? (() => Effect.die("create not stubbed")),
    searchVinyls: overrides.searchVinyls ?? (() => Effect.die("searchVinyls not stubbed")),
  });
}

function vinylFixture(overrides: Partial<Vinyl> = {}): Vinyl {
  return {
    id: "1",
    title: "Test",
    name: null,
    artist: "Artist",
    label: "Label",
    description: "Desc",
    releaseDate: 0,
    recordDate: 0,
    tracklist: [],
    ...overrides,
  };
}

function genreFixture(overrides: Partial<Genre> = {}): Genre {
  return { title: "Rock", value: "Rock", ...overrides };
}

function userFixture(overrides: Partial<User> = {}): User {
  return {
    id: "u1",
    name: "Alice",
    email: "alice@test.com",
    image: null,
    emailVerified: false,
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

function commentFixture(overrides: Partial<VinylComment> = {}): VinylComment {
  return {
    id: "c1",
    text: "Great",
    vinylId: "1",
    userId: "u1",
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    ...overrides,
  };
}

function serviceWith(repo: Layer.Layer<VinylRepository>): Layer.Layer<VinylService> {
  return VinylLayer.pipe(Layer.provide(repo));
}

describe("VinylService", () => {
  describe("getVinyls", () => {
    testEffect(
      serviceWith(
        fakeRepository({
          findAll: () =>
            Effect.succeed([
              vinylFixture({
                id: "1",
                title: "Abbey Road",
                artist: "The Beatles",
              }),
              vinylFixture({
                id: "2",
                title: "Rumours",
                artist: "Fleetwood Mac",
              }),
            ]),
        }),
      ),
    )(
      "returns all vinyls",
      Effect.gen(function* () {
        const svc = yield* VinylService;
        const result = yield* svc.getVinyls();
        expect(result).toHaveLength(2);
        expect(result[0].title).toBe("Abbey Road");
      }),
    );

    testEffect(
      serviceWith(
        fakeRepository({
          findAll: () => Effect.succeed([]),
        }),
      ),
    )(
      "returns empty array when no vinyls exist",
      Effect.gen(function* () {
        const svc = yield* VinylService;
        const result = yield* svc.getVinyls();
        expect(result).toEqual([]);
      }),
    );
  });

  describe("getVinyl", () => {
    testEffect(
      serviceWith(
        fakeRepository({
          findByTitle: () =>
            Effect.succeed([
              {
                vinyl: vinylFixture({ title: "Abbey Road" }),
                genre: genreFixture(),
              },
              {
                vinyl: vinylFixture({ title: "Abbey Road" }),
                genre: genreFixture({ title: "Pop", value: "Pop" }),
              },
            ]),
        }),
      ),
    )(
      "returns vinyl with genres when found via join",
      Effect.gen(function* () {
        const svc = yield* VinylService;
        const result = yield* svc.getVinylByTitle("Abbey Road");
        expect(result).toHaveLength(1);
        expect(result[0].genre).toEqual(["Rock", "Pop"]);
      }),
    );

    testEffect(
      serviceWith(
        fakeRepository({
          findByTitle: () => Effect.succeed([{ vinyl: vinylFixture({ title: "Abbey Road" }), genre: null }]),
        }),
      ),
    )(
      "returns a vinyl without genres from the left join",
      Effect.gen(function* () {
        const svc = yield* VinylService;
        const result = yield* svc.getVinylByTitle("Abbey Road");
        expect(result).toHaveLength(1);
        expect(result[0].genre).toEqual([]);
      }),
    );

    testEffect(
      serviceWith(
        fakeRepository({
          findByTitle: () => Effect.succeed([]),
        }),
      ),
    )(
      "returns empty array when vinyl not found anywhere",
      Effect.gen(function* () {
        const svc = yield* VinylService;
        const result = yield* svc.getVinylByTitle("Nonexistent");
        expect(result).toEqual([]);
      }),
    );

    testEffect(
      serviceWith(
        fakeRepository({
          findByTitle: () =>
            Effect.succeed([
              { vinyl: vinylFixture(), genre: genreFixture() },
              { vinyl: vinylFixture(), genre: genreFixture() },
              {
                vinyl: vinylFixture(),
                genre: genreFixture({ title: "Pop", value: "Pop" }),
              },
            ]),
        }),
      ),
    )(
      "deduplicates genres",
      Effect.gen(function* () {
        const svc = yield* VinylService;
        const result = yield* svc.getVinylByTitle("Test");
        expect(result[0].genre).toEqual(["Rock", "Pop"]);
      }),
    );
  });

  describe("getVinylBasedOnGenre", () => {
    testEffect(
      serviceWith(
        fakeRepository({
          findByGenre: () =>
            Effect.succeed([
              {
                vinyl: vinylFixture({ title: "Abbey Road" }),
                genre: genreFixture(),
              },
            ]),
        }),
      ),
    )(
      "returns vinyls matching a genre",
      Effect.gen(function* () {
        const svc = yield* VinylService;
        const result = yield* svc.getVinylBasedOnGenre("Rock");
        expect(result).toHaveLength(1);
        expect(result[0].vinyl.title).toBe("Abbey Road");
      }),
    );
  });

  describe("getVinylWithComment", () => {
    testEffect(
      serviceWith(
        fakeRepository({
          findWithComments: () =>
            Effect.succeed([
              {
                comment: commentFixture({ text: "Great album" }),
                user: userFixture(),
                vinyl: vinylFixture({ title: "Abbey Road" }),
              },
            ]),
        }),
      ),
    )(
      "returns comments with user info",
      Effect.gen(function* () {
        const svc = yield* VinylService;
        const result = yield* svc.getVinylWithComment("Abbey Road");
        expect(result).toHaveLength(1);
        expect(result[0].comment.text).toBe("Great album");
      }),
    );
  });

  describe("createVinyl", () => {
    const createFn = vi.fn().mockReturnValue(Effect.void);

    testEffect(
      serviceWith(
        fakeRepository({
          create: createFn,
        }),
      ),
    )(
      "calls repository create with mapped fields",
      Effect.gen(function* () {
        const svc = yield* VinylService;
        yield* svc.createVinyl({
          title: "New Album",
          artist: "New Artist",
          productLabel: "Label",
          description: "A description",
          releaseDate: new Date("2024-01-01"),
          recordDate: new Date("2023-06-01"),
          genre: [{ title: "rock", value: "Rock" }],
          tracklist: [{ title: "Track 1" }],
        });
        expect(createFn).toHaveBeenCalledOnce();
        const [input, genreIds] = createFn.mock.calls[0];
        expect(input.title).toBe("New Album");
        expect(input.artist).toBe("New Artist");
        expect(input.label).toBe("Label");
        expect(genreIds).toEqual(["rock"]);
      }),
    );
  });

  describe("searchVinyls", () => {
    testEffect(
      serviceWith(
        fakeRepository({
          searchVinyls: (_term) =>
            Effect.succeed(
              [
                vinylFixture({
                  id: "2",
                  title: "Songs for Lovers",
                  name: "Songs for Lovers",
                  artist: "Abbey Something",
                  label: "Warner",
                }),
                vinylFixture({
                  id: "1",
                  title: "Abbey Road",
                  name: "Abbey Road",
                  artist: "The Beatles",
                  label: "Apple",
                }),
              ],
              // both rows match the term: id 2 via artist, id 1 via name
            ),
        }),
      ),
    )(
      "ranks name matches above artist matches and returns lean slices",
      Effect.gen(function* () {
        const svc = yield* VinylService;
        const result = yield* svc.searchVinyls("abbey");
        expect(result).toHaveLength(2);
        expect(result[0].id).toBe("1");
        expect(result[1].id).toBe("2");
        expect(result[0]).toEqual({
          id: "1",
          title: "Abbey Road",
          name: "Abbey Road",
          artist: "The Beatles",
        });
      }),
    );

    testEffect(
      serviceWith(
        fakeRepository({
          searchVinyls: () => Effect.succeed([]),
        }),
      ),
    )(
      "returns an empty array when nothing matches",
      Effect.gen(function* () {
        const svc = yield* VinylService;
        const result = yield* svc.searchVinyls("xyzzy");
        expect(result).toEqual([]);
      }),
    );
  });

  describe("error handling", () => {
    testEffect(
      serviceWith(
        fakeRepository({
          findAll: () =>
            Effect.fail(
              new RepositoryError({
                message: "connection lost",
                cause: undefined,
              }),
            ),
        }),
      ),
    )(
      "wraps repository failures in typed errors",
      Effect.gen(function* () {
        const svc = yield* VinylService;
        const error = yield* Effect.flip(svc.getVinyls());
        expect(error._tag).toBe("@myvinylcollection/service/vinyl/VinylService/GeneralError");
      }),
    );

    testEffect(
      serviceWith(
        fakeRepository({
          create: () =>
            Effect.fail(
              new RepositoryError({
                message: "unique constraint",
                cause: undefined,
              }),
            ),
        }),
      ),
    )(
      "wraps create failures in CreateError",
      Effect.gen(function* () {
        const svc = yield* VinylService;
        const error = yield* Effect.flip(
          svc.createVinyl({
            title: "Dup",
            artist: "Dup",
            productLabel: "Dup",
            description: "Dup",
            releaseDate: new Date(),
            recordDate: new Date(),
            genre: [],
            tracklist: [],
          }),
        );
        expect(error._tag).toBe("@myvinylcollection/service/vinyl/VinylService/CreateError");
      }),
    );
  });
});
