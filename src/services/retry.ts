import { type Effect, Schedule } from "effect";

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
  ...[...TRANSIENT_CODES].map((code) => code.toLowerCase()),
];

function isTransientError(error: Error): boolean {
  if ("code" in error && typeof error.code === "string" && TRANSIENT_CODES.has(error.code)) {
    return true;
  }
  const message = error.message.toLowerCase();
  return TRANSIENT_MESSAGE_FRAGMENTS.some((fragment) => message.includes(fragment));
}

export function isTransientCause(cause: unknown): boolean {
  const seen = new Set<unknown>();
  let current: unknown = cause;
  while (current instanceof Error && !seen.has(current)) {
    seen.add(current);
    if (isTransientError(current)) return true;
    current = current.cause;
  }
  return false;
}

const transientRetrySchedule = Schedule.exponential("200 millis", 2).pipe(Schedule.jittered, Schedule.take(3));

const tightTransientRetrySchedule = Schedule.exponential("50 millis", 2).pipe(Schedule.jittered, Schedule.take(2));

const makeTransientRetry = (schedule: Schedule.Schedule<unknown, unknown, never, never>) =>
  ({
    while: (error: { readonly cause: unknown }) => isTransientCause(error.cause),
    schedule,
  }) satisfies Effect.Retry.Options<{ readonly cause: unknown }>;

export const transientRetry = makeTransientRetry(transientRetrySchedule);
export const tightTransientRetry = makeTransientRetry(tightTransientRetrySchedule);
