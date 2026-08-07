import { Effect, Exit, Option } from "effect";
import { describe, expect, it } from "vitest";
import { isTransientCause, retryTransient } from "#/services/retry";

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

  it("classifies an AggregateError containing a transient error as transient", () => {
    expect(isTransientCause(new AggregateError([new Error("read ECONNRESET")]))).toBe(true);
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

describe("retryTransient", () => {
  it("succeeds after transient failures once the cause recovers", async () => {
    const { effect, attempts } = failingEffect(nodeError("read ECONNRESET", "ECONNRESET"), 2);
    const result = await Effect.runPromise(retryTransient(effect));
    expect(result).toBe("recovered");
    expect(attempts()).toBe(3);
  });

  it("does not retry permanent failures", async () => {
    const { effect, attempts } = failingEffect(new Error("invalid input syntax for type integer"), Infinity);
    const exit = await Effect.runPromiseExit(retryTransient(effect));
    expect(Exit.isFailure(exit)).toBe(true);
    expect(attempts()).toBe(1);
  });

  it("propagates the last failure once retries are exhausted", async () => {
    const { effect, attempts } = failingEffect(nodeError("connect ECONNREFUSED", "ECONNREFUSED"), Infinity);
    const exit = await Effect.runPromiseExit(retryTransient(effect));
    expect(Exit.isFailure(exit)).toBe(true);
    expect(attempts()).toBe(4);
    const failure = Exit.findErrorOption(exit);
    expect(Option.isSome(failure)).toBe(true);
    if (Option.isSome(failure)) {
      expect(failure.value._tag).toBe("RetryableError");
    }
  });
});
