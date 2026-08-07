import { Effect, Schedule } from "effect";

const TRANSIENT_CODES = new Set([
  "ECONNRESET",
  "ECONNREFUSED",
  "ECONNCLOSED",
  "ECONNABORTED",
  "ETIMEDOUT",
  "EPIPE",
  "EPROTO",
  "ENOTCONN",
  "ENOTFOUND",
  "EAI_AGAIN",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "ENETDOWN",
]);

const TRANSIENT_MESSAGE_FRAGMENTS = [
  "connection terminated",
  "connection refused",
  "connection reset",
  "connection closed",
  "connection timed out",
  "connect timeout",
  "socket hang up",
  "socket timeout",
  "timeout exceeded when trying to connect",
  "client was closed and is not queryable",
  "the database has closed its connection",
  "server closed the connection",
  "terminating connection",
  "premature close",
  "no more data",
  "end of file",
  "pool destroyed",
  "getaddrinfo",
  "econnreset",
  "econnrefused",
  "etimedout",
  "enotfound",
  "eai_again",
  "epipe",
];

function isTransientError(error: Error): boolean {
  const code = "code" in error ? (error as { code?: unknown }).code : undefined;
  if (typeof code === "string" && TRANSIENT_CODES.has(code)) return true;
  const message = error.message.toLowerCase();
  return TRANSIENT_MESSAGE_FRAGMENTS.some((fragment) => message.includes(fragment));
}

export function isTransientCause(cause: unknown): boolean {
  if (cause instanceof AggregateError) {
    return cause.errors.some((error) => isTransientCause(error));
  }
  const seen = new Set<unknown>();
  let current: unknown = cause;
  while (current instanceof Error && !seen.has(current)) {
    seen.add(current);
    if (isTransientError(current)) return true;
    current = current.cause;
  }
  return false;
}

export const transientRetrySchedule = Schedule.exponential("200 millis", 2).pipe(Schedule.take(3));

export function retryTransient<A, E extends { readonly cause: unknown }>(
  effect: Effect.Effect<A, E>,
): Effect.Effect<A, E> {
  return effect.pipe(
    Effect.retry({
      while: (error) => isTransientCause(error.cause),
      schedule: transientRetrySchedule,
    }),
  );
}
