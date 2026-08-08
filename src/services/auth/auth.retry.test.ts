import { Effect, Exit, Fiber, Layer, Option } from "effect";
import { TestClock } from "effect/testing";
import { describe, expect, vi } from "vitest";
import { AuthService } from "#/services/auth";
import type { Session } from "#/services/auth/types";
import { testEffect } from "#/test/effect";

const { getSessionStub } = vi.hoisted(() => ({ getSessionStub: vi.fn() }));

vi.mock("#/lib/auth", () => ({
  auth: { api: { getSession: getSessionStub } },
}));

const layer: Layer.Layer<AuthService> = Layer.merge(AuthService.Live, TestClock.layer());

function nodeError(message: string, code?: string): Error {
  return Object.assign(new Error(message), code ? { code } : {});
}

function sessionFixture(): Session {
  const now = new Date();
  return {
    session: {
      id: "s1",
      createdAt: now,
      updatedAt: now,
      userId: "u1",
      expiresAt: new Date(now.getTime() + 60_000),
      token: "token-1",
    },
    user: {
      id: "u1",
      createdAt: now,
      updatedAt: now,
      email: "alice@example.com",
      emailVerified: false,
      name: "Alice",
    },
  };
}

function advanceUntilDone<A, E>(fiber: Fiber.Fiber<A, E>): Effect.Effect<A, E> {
  return Effect.gen(function* () {
    for (let i = 0; i < 50; i++) {
      yield* TestClock.adjust("250 millis");
      yield* Effect.yieldNow;
    }
    return yield* Fiber.join(fiber);
  });
}

describe("AuthService session retry behavior", () => {
  testEffect(layer)(
    "getSession retries transient failures and recovers",
    Effect.gen(function* () {
      let calls = 0;
      getSessionStub.mockReset();

      getSessionStub.mockImplementation(() => {
        calls += 1;
        if (calls <= 2) {
          return Promise.reject(nodeError("read ECONNRESET", "ECONNRESET"));
        }
        return Promise.resolve(sessionFixture());
      });
      const service = yield* AuthService;
      const fiber = yield* service.getSession(new Headers()).pipe(Effect.forkDetach);
      const result = yield* advanceUntilDone(fiber);
      expect(Option.isSome(result)).toBe(true);
      if (Option.isSome(result)) {
        expect(result.value.user.email).toBe("alice@example.com");
      }
      expect(calls).toBe(3);
    }),
  );

  testEffect(layer)(
    "getSession fails immediately on a permanent failure without retrying",
    Effect.gen(function* () {
      let calls = 0;
      getSessionStub.mockReset();

      getSessionStub.mockImplementation(() => {
        calls += 1;
        return Promise.reject(new Error("boom"));
      });
      const service = yield* AuthService;
      const exit = yield* service.getSession(new Headers()).pipe(Effect.exit);
      expect(Exit.isFailure(exit)).toBe(true);
      expect(calls).toBe(1);
    }),
  );

  testEffect(layer)(
    "getSession uses the tighter retry policy and stops after three attempts",
    Effect.gen(function* () {
      let calls = 0;
      getSessionStub.mockReset();

      getSessionStub.mockImplementation(() => {
        calls += 1;
        return Promise.reject(nodeError("connect ECONNREFUSED", "ECONNREFUSED"));
      });
      const service = yield* AuthService;
      const fiber = yield* service.getSession(new Headers()).pipe(Effect.forkDetach);
      const exit = yield* advanceUntilDone(fiber).pipe(Effect.exit);
      expect(Exit.isFailure(exit)).toBe(true);
      expect(calls).toBe(3);
    }),
  );

  testEffect(layer)(
    "requireSession does not retry when there is no session",
    Effect.gen(function* () {
      getSessionStub.mockReset();

      getSessionStub.mockResolvedValue(null);
      const service = yield* AuthService;
      const exit = yield* service.requireSession(new Headers()).pipe(Effect.exit);
      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        expect(
          Exit.findErrorOption(exit).pipe(
            Option.map((e) => e._tag),
            Option.getOrElse(() => "none"),
          ),
        ).toBe("UnauthorizedError");
      }
      expect(getSessionStub).toHaveBeenCalledTimes(1);
    }),
  );
});
