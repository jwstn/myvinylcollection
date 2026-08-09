import { Cause, Effect, Exit, Fiber, Option } from "effect";
import { TestClock } from "effect/testing";
import { describe, expect, it } from "vitest";
import { isTransientCause, transientRetry } from "#/services/retry";
import { testEffect } from "#/test/effect";

function nodeError(message: string, code?: string): Error {
  return Object.assign(new Error(message), code ? { code } : {});
}

class RetryableError extends Error {
  readonly _tag = "RetryableError";
  constructor(readonly cause: unknown) {
    super("retryable");
  }
}

function failingEffect(
  failure: unknown,
  succeedAfter: number,
): { effect: Effect.Effect<string, RetryableError>; attempts: () => number } {
  let attempts = 0;
  const effect = Effect.gen(function* () {
    attempts += 1;
    if (attempts <= succeedAfter) {
      return yield* Effect.fail(new RetryableError(failure));
    }
    return "recovered";
  });
  return { effect, attempts: () => attempts };
}

function advanceUntilDone(fiber: Fiber.Fiber<string, RetryableError>): Effect.Effect<string, RetryableError> {
  return Effect.gen(function* () {
    for (let i = 0; i < 4; i++) {
      yield* TestClock.adjust("1 second");
    }
    return yield* Fiber.join(fiber);
  });
}

describe("isTransientCause", () => {
  it("classifies ECONNRESET as transient", () => {
    expect(isTransientCause(nodeError("read ECONNRESET", "ECONNRESET"))).toBe(true);
  });

  it("classifies ECONNREFUSED as transient", () => {
    expect(isTransientCause(nodeError("connect ECONNREFUSED", "ECONNREFUSED"))).toBe(true);
  });

  it("classifies a connection timeout as transient", () => {
    expect(isTransientCause(new Error("Connection terminated due to connection timeout"))).toBe(true);
  });

  it("classifies a socket hang up as transient", () => {
    expect(isTransientCause(new Error("socket hang up"))).toBe(true);
  });

  it("classifies a chained transient cause as transient", () => {
    expect(isTransientCause(new Error("outer", { cause: nodeError("read ECONNRESET", "ECONNRESET") }))).toBe(true);
  });

  it("does not classify a unique constraint violation as transient", () => {
    expect(isTransientCause(new Error('duplicate key value violates unique constraint "vinyl_pkey"'))).toBe(false);
  });

  it("does not classify a syntax error as transient", () => {
    expect(isTransientCause(new Error("invalid input syntax for type integer"))).toBe(false);
  });

  it("does not classify plain errors as transient", () => {
    expect(isTransientCause(new Error("boom"))).toBe(false);
  });

  it("does not classify non-error values as transient", () => {
    expect(isTransientCause(undefined)).toBe(false);
    expect(isTransientCause(null)).toBe(false);
    expect(isTransientCause("connection reset")).toBe(false);
  });
});

describe("transientRetry", () => {
  testEffect(TestClock.layer())(
    "succeeds after transient failures once the cause recovers",
    Effect.gen(function* () {
      const { effect, attempts } = failingEffect(nodeError("read ECONNRESET", "ECONNRESET"), 2);
      const fiber = yield* Effect.retry(effect, transientRetry).pipe(Effect.forkDetach);
      const result = yield* advanceUntilDone(fiber);
      expect(result).toBe("recovered");
      expect(attempts()).toBe(3);
    }),
  );

  testEffect(TestClock.layer())(
    "does not retry permanent failures",
    Effect.gen(function* () {
      const { effect, attempts } = failingEffect(new Error("invalid input syntax for type integer"), Infinity);
      const exit = yield* Effect.retry(effect, transientRetry).pipe(Effect.exit);
      expect(Exit.isFailure(exit)).toBe(true);
      expect(attempts()).toBe(1);
    }),
  );

  testEffect(TestClock.layer())(
    "propagates the last failure once retries are exhausted",
    Effect.gen(function* () {
      const { effect, attempts } = failingEffect(nodeError("connect ECONNREFUSED", "ECONNREFUSED"), Infinity);
      const fiber = yield* Effect.retry(effect, transientRetry).pipe(Effect.forkDetach);
      const exit = yield* advanceUntilDone(fiber).pipe(Effect.exit);
      expect(Exit.isFailure(exit)).toBe(true);
      expect(attempts()).toBe(4);
      const failure = Exit.findErrorOption(exit);
      expect(Option.isSome(failure)).toBe(true);
      if (Option.isSome(failure)) {
        expect(failure.value._tag).toBe("RetryableError");
      }
    }),
  );

  testEffect(TestClock.layer())(
    "is interruptible while waiting on a retry backoff",
    Effect.gen(function* () {
      const { effect } = failingEffect(nodeError("read ECONNRESET", "ECONNRESET"), Infinity);
      const fiber = yield* Effect.retry(effect, transientRetry).pipe(Effect.forkDetach);
      yield* TestClock.adjust("100 millis");
      yield* Fiber.interrupt(fiber);
      const exit = yield* Fiber.join(fiber).pipe(Effect.exit);
      expect(Exit.isFailure(exit)).toBe(true);
      if (Exit.isFailure(exit)) {
        expect(Cause.hasInterrupts(exit.cause)).toBe(true);
      }
    }),
  );
});
